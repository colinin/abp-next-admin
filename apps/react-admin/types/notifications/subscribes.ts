import type { PagedAndSortedResultRequestDto } from "#/abp-core";

interface UserSubscreNotification {
	name: string;
	/**
	 * 通知提供者
	 * @description 为空表示订阅了所有通知提供者
	 */
	provider?: string;
}

interface UserSubscriptionsResult {
	isSubscribed: boolean;
}

type GetSubscriptionsPagedListInput = PagedAndSortedResultRequestDto & {
	/** 通知提供者 */
	provider?: string;
};

export type { GetSubscriptionsPagedListInput, UserSubscreNotification, UserSubscriptionsResult };
