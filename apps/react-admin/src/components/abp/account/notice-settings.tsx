import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { Card, Collapse, List, Skeleton, Switch, Tabs } from "antd";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import type { NotificationProviderDto } from "#/notifications/definitions";
import type { UserSubscreNotification } from "#/notifications/subscribes";

import {
	getMySubscribesApi,
	subscribeApi,
	unSubscribeApi,
} from "@/api/management/notifications/my-subscribes";
import { getAssignableNotifiersApi, getAssignableProvidersApi } from "@/api/management/notifications/notifications";

interface NotificationItem {
	description?: string;
	displayName: string;
	name: string;
	/** 通知提供者, 为空表示所有通知提供者都可以发布通知 */
	providers: string[];
}

interface NotificationGroup {
	displayName: string;
	name: string;
	notifications: NotificationItem[];
}

interface ProviderTab {
	key: string;
	label: string;
	value: string;
}

/**
 * 订阅了所有通知提供者的记录标识
 */
const ALL_PROVIDERS = "*";

const NotificationSettings: React.FC = () => {
	const { t: $t } = useTranslation();
	const [loading, setLoading] = useState(false);
	const [activeProvider, setActiveProvider] = useState("");
	const [providers, setProviders] = useState<NotificationProviderDto[]>([]);
	const [notificationGroups, setNotificationGroups] = useState<NotificationGroup[]>([]);
	/**
	 * 通知名称 -> 已订阅的通知提供者列表
	 * @description ALL_PROVIDERS 表示订阅了所有通知提供者
	 */
	const [subscriptions, setSubscriptions] = useState<Record<string, string[]>>({});
	const [pendingKey, setPendingKey] = useState("");

	const providerTabs = useMemo((): ProviderTab[] => {
		if (providers.length === 0) {
			return [
				{
					key: "__all__",
					label: $t("abp.account.settings.allProviders"),
					value: "",
				},
			];
		}
		return providers.map((provider) => ({
			key: provider.value,
			label: provider.name || provider.value,
			value: provider.value,
		}));
	}, [providers, $t]);

	useEffect(() => {
		initData();
	}, []);

	const initData = async () => {
		try {
			setLoading(true);
			const [subRes, notifierRes, providerRes] = await Promise.all([
				getMySubscribesApi(),
				getAssignableNotifiersApi(),
				getAssignableProvidersApi(),
			]);

			setProviders(providerRes.items);
			setActiveProvider(
				providerRes.items.length > 0 ? providerRes.items[0]!.value : "__all__",
			);

			setNotificationGroups(
				notifierRes.items.map((group) => ({
					displayName: group.displayName,
					name: group.name,
					notifications: group.notifications.map((notification) => ({
						description: notification.description,
						displayName: notification.displayName,
						name: notification.name,
						providers: notification.providers ?? [],
					})),
				})),
			);

			const subscribeMap = buildSubscriptionMap(subRes.items);
			setSubscriptions(subscribeMap);
		} catch (error) {
			console.error(error);
		} finally {
			setLoading(false);
		}
	};

	const isSubscribed = (notificationName: string, providerName: string): boolean => {
		const providerNames = subscriptions[notificationName] ?? [];
		return providerNames.includes(ALL_PROVIDERS) || providerNames.includes(providerName);
	};

	/**
	 * 获取指定通知提供者可以发布的通知
	 */
	const getProviderNotifications = (group: NotificationGroup, providerName: string): NotificationItem[] => {
		if (!providerName) {
			return group.notifications;
		}
		return group.notifications.filter(
			(notification) =>
				notification.providers.length === 0 ||
				notification.providers.some((provider) => provider.toLowerCase() === providerName.toLowerCase()),
		);
	};

	/**
	 * 获取指定通知提供者的通知分组
	 */
	const getProviderGroups = (providerName: string): NotificationGroup[] => {
		return notificationGroups
			.map((group) => ({
				...group,
				notifications: getProviderNotifications(group, providerName),
			}))
			.filter((group) => group.notifications.length > 0);
	};

	const buildSubscriptionMap = (items: UserSubscreNotification[]): Record<string, string[]> => {
		const map: Record<string, string[]> = {};
		items.forEach((item) => {
			const providerNames = map[item.name] ?? (map[item.name] = []);
			providerNames.push(item.provider ?? ALL_PROVIDERS);
		});
		return map;
	};

	/**
	 * 重新获取用户的订阅数据
	 * @description 订阅所有提供者/取消单个提供者时, 后端会转换订阅记录, 需要刷新
	 */
	const refreshSubscriptions = async () => {
		const subRes = await getMySubscribesApi();
		setSubscriptions(buildSubscriptionMap(subRes.items));
	};

	const onToggle = async (notification: NotificationItem, providerName: string, checked: boolean) => {
		const previous = subscriptions;
		setPendingKey(`${notification.name}:${providerName}`);

		try {
			if (providers.length === 0) {
				// 没有可用的通知提供者时, 退化为订阅所有通知提供者
				if (checked) {
					await subscribeApi(notification.name);
				} else {
					await unSubscribeApi(notification.name);
				}
			} else if (checked) {
				// 当前通知可用的通知提供者
				const availableProviders = providers
					.map((provider) => provider.value)
					.filter(
						(value) =>
							notification.providers.length === 0 ||
							notification.providers.some((provider) => provider.toLowerCase() === value.toLowerCase()),
					);
				const currentProviders = availableProviders.filter((value) => isSubscribed(notification.name, value));
				const nextProviders = Array.from(new Set([...currentProviders, providerName]));

				if (nextProviders.length === availableProviders.length) {
					// 所有可用提供者都已订阅, 直接订阅所有通知提供者
					await subscribeApi(notification.name);
				} else {
					await subscribeApi(notification.name, providerName);
				}
			} else {
				// 取消指定提供者的订阅;
				// 若用户订阅了所有提供者, 后端会转换为订阅其余提供者
				await unSubscribeApi(notification.name, providerName);
			}

			await refreshSubscriptions();
			toast.success($t("AbpUi.SavedSuccessfully"));
		} catch (error) {
			console.error(error);
			// 提交失败时回滚
			setSubscriptions(previous);
		} finally {
			setPendingKey("");
		}
	};

	const renderNotifications = (providerName: string) => (
		<Collapse defaultActiveKey={notificationGroups.map((g) => g.name)}>
			{getProviderGroups(providerName).map((group) => (
				<Collapse.Panel header={group.displayName} key={group.name}>
					<List
						itemLayout="horizontal"
						dataSource={group.notifications}
						renderItem={(item) => (
							<List.Item
								actions={[
									<Switch
										key="switch"
										checked={isSubscribed(item.name, providerName)}
										loading={pendingKey === `${item.name}:${providerName}`}
										onChange={(checked) => onToggle(item, providerName, checked)}
									/>,
								]}
							>
								<List.Item.Meta title={item.displayName} description={item.description} />
							</List.Item>
						)}
					/>
				</Collapse.Panel>
			))}
		</Collapse>
	);

	if (loading && notificationGroups.length === 0) {
		return (
			<Card title={$t("abp.account.settings.noticeSettings")} bordered={false}>
				<Skeleton active paragraph={{ rows: 6 }} />
			</Card>
		);
	}

	return (
		<Card title={$t("abp.account.settings.noticeSettings")} bordered={false}>
			<Tabs
				activeKey={activeProvider}
				items={providerTabs.map((provider) => ({
					key: provider.key,
					label: provider.label,
					children: renderNotifications(provider.value),
				}))}
				onChange={setActiveProvider}
			/>
		</Card>
	);
};

export default NotificationSettings;
