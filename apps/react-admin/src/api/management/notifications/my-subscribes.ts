import type { ListResultDto } from "#/abp-core";

import type { UserSubscreNotification } from "#/notifications/subscribes";

import requestClient from "../../request";

/**
 * 获取我的所有订阅通知
 * @returns 订阅通知列表
 */
export function getMySubscribesApi(): Promise<ListResultDto<UserSubscreNotification>> {
	return requestClient.get<ListResultDto<UserSubscreNotification>>("/api/notifications/my-subscribes/all");
}

/**
 * 订阅通知
 * @param name 通知名称
 * @param provider 通知提供者, 为空表示订阅所有通知提供者
 */
export function subscribeApi(name: string, provider?: string): Promise<void> {
	return requestClient.post("/api/notifications/my-subscribes", {
		name,
		provider,
	});
}

/**
 * 取消订阅通知
 * @param name 通知名称
 * @param provider 通知提供者, 为空表示取消该通知的所有订阅
 */
export function unSubscribeApi(name: string, provider?: string): Promise<void> {
	const query = new URLSearchParams({ name });
	if (provider) {
		query.set("provider", provider);
	}
	return requestClient.delete(`/api/notifications/my-subscribes?${query.toString()}`);
}
