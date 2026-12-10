import type { ApiListQueryInput, CursorPage } from '@/common/api-query';
import type { CommentCreateResponse } from '@/infrastructure/database/schema/comments.schema';

export interface ICommentsRepository {
  list(
    storeSlug: string,
    productSlug: string,
    query: ApiListQueryInput,
  ): Promise<CursorPage<Record<string, unknown>> | undefined>;
  publishedProductById(
    productId: string,
  ): Promise<{ aiCommentModerationEnabled: boolean } | undefined>;
  find(
    commentId: string,
    productId: string,
    userId: string,
  ): Promise<
    { version: number; aiCommentModerationEnabled: boolean } | undefined
  >;
  findCreateRequest(
    userId: string,
    idempotencyKey: string,
  ): Promise<
    { requestHash: string; response: CommentCreateResponse } | undefined
  >;
  create(
    productId: string,
    userId: string,
    content: string,
    idempotencyKey: string,
    requestHash: string,
    moderated: boolean,
  ): Promise<CommentCreateResponse>;
  update(
    commentId: string,
    productId: string,
    userId: string,
    content: string,
    version: number,
    moderated: boolean,
  ): Promise<CommentCreateResponse | undefined>;
  deleteOwn(
    commentId: string,
    productId: string,
    userId: string,
  ): Promise<{ id: string } | undefined>;
}
