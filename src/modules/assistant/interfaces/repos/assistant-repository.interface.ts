export const ASSISTANT_REPOSITORY = Symbol('ASSISTANT_REPOSITORY');

export interface IAssistantRepository {
  findTodayOrders(
    storeId: string,
    timeZone: string,
  ): Promise<{ id: string; status: string }[]>;
  findLowStock(
    storeId: string,
  ): Promise<
    { productId: string; name: string; sku: string; available: number }[]
  >;
  findUserIdByEmail(email: string): Promise<string | undefined>;
  findMemberIdByEmail(
    organizationId: string,
    email: string,
  ): Promise<string | undefined>;
  findInvitationIdByEmail(
    organizationId: string,
    email: string,
  ): Promise<string | undefined>;
}
