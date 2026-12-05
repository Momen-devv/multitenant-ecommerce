import type { components, paths } from './schema';

export interface ApiSuccess<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  path: string;
  correlationId?: string;
}

export interface ApiFailure {
  statusCode: number;
  error: string;
  timestamp: string;
  path: string;
  correlationId: string;
  message: string | string[];
  code?: string;
  details?: Record<string, unknown>;
  stack?: string;
}

// These controller responses have no body schema or a generic data schema in Swagger.
interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  phoneNumber?: string | null;
  phoneNumberVerified?: boolean | null;
  createdAt: string;
  updatedAt: string;
  role?: string | null;
  isActive?: boolean;
}

interface Session {
  user: SessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    activeOrganizationId?: string | null;
    impersonatedBy?: string | null;
  };
}

export interface StoreProfile {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  defaultCurrency: string;
  logo: string | null;
  status: 'active' | 'owner_closed' | 'platform_suspended';
}

type Schemas = components['schemas'];

export type Notification = Schemas['NotificationMessageDto'];
export type NotificationPage = Schemas['NotificationPageDto'];
export type NotificationPreferenceUpdate =
  Schemas['NotificationPreferenceItemDto'];
export type NotificationPreference = Omit<
  Schemas['NotificationPreferenceResultDto'],
  'audience'
> &
  Pick<NotificationPreferenceUpdate, 'audience'>;

export type PlatformRole = Schemas['SetPlatformUserRoleDto']['role'];

export interface PlatformUser extends SessionUser {
  banned?: boolean | null;
  banReason?: string | null;
  banExpires?: string | null;
  deactivatedAt?: string | null;
}

export type PlatformUserSession = Session['session'] & {
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type AccountSession = PlatformUserSession & { token: string };

export interface AssistantResult {
  action: string;
  message: string;
  commands?: { action: string; label: string; example: string }[];
  status?: 'needs_input' | 'needs_confirmation' | 'completed' | 'failed';
  draftId?: string;
  field?: 'email' | 'store slug' | 'duration' | 'role';
  options?: { label: string; value: string }[];
  links?: { href: string; label: string }[];
  sessions?: Pick<PlatformUserSession, 'id' | 'expiresAt'>[];
}

export interface LinkedAccount {
  id: string;
  accountId: string;
  providerId: string;
}

export interface StoreMember {
  id: string;
  role: string;
  user: Pick<SessionUser, 'id' | 'name' | 'email'>;
}

export type PlatformStore = Pick<
  StoreProfile,
  'id' | 'name' | 'slug' | 'description' | 'logo' | 'status'
> & {
  owner: StoreMember['user'];
  createdAt: string;
  updatedAt: string;
};

interface PlatformStoreMembershipSummary {
  totalMembers: number;
  byRole: Record<string, number>;
}

export interface StoreInvitation {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: string;
  organizationId: string;
  organizationName?: string;
}

export interface StoreInvitationDetail extends StoreInvitation {
  organizationName: string;
  inviterEmail: string;
}

export interface PlanPrice {
  id: string;
  amount: number;
  currency: string;
  interval: 'month' | 'year';
}

interface Plan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  features: Record<string, boolean>;
  limits: Record<string, number>;
}

export interface PublicPlan extends Plan {
  prices: PlanPrice[];
}

export interface PlatformPlanPrice extends PlanPrice {
  isActive: boolean;
  stripePriceId: string | null;
}

export interface PlatformPlan extends Plan {
  isActive: boolean;
  stripeProductId: string | null;
  provisioningStatus: 'pending' | 'processing' | 'ready' | 'failed';
  provisioningError: string | null;
  prices: PlatformPlanPrice[];
}

export interface StoreSubscription {
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  cancelAt: string | null;
  trialEndsAt: string | null;
  plan: Plan;
  price: PlanPrice;
}

// Swagger reflects nullable Category strings as objects and pageInfo as a generic object.
export type ManagedCategory = Omit<
  Schemas['CategoryResponseDto'],
  'description' | 'archivedAt' | 'publishedAt'
> & {
  description: string | null;
  archivedAt: string | null;
  publishedAt: string | null;
};

interface CategoryPage {
  items: ManagedCategory[];
  pageInfo: { nextCursor: string | null; hasNextPage: boolean };
}

type VariantNumbers = 'compareAtPrice' | 'weightGrams';

// Swagger reflects nullable Variant numbers as generic objects.
export type ManagedVariant = Omit<
  Schemas['ProductVariantResponseDto'],
  VariantNumbers | 'onHand' | 'reserved'
> &
  Record<VariantNumbers | 'onHand' | 'reserved', number | null>;

export type ManagedProductImage = Omit<
  Schemas['ProductImageResponseDto'],
  'altText' | 'publicUrl' | 'imageKey'
> & {
  altText: string | null;
  publicUrl: string | null;
};

export type ManagedProduct = Omit<
  Schemas['ProductResponseDto'],
  'description' | 'archivedAt' | 'publishedAt' | 'variants' | 'images'
> & {
  description: string | null;
  archivedAt: string | null;
  publishedAt: string | null;
  variants: ManagedVariant[];
  images: ManagedProductImage[];
};

export type ProductContent = Omit<
  ManagedProduct,
  'store' | 'options' | 'images' | 'variants' | 'categories'
>;

type ProductDraftFields = Omit<
  Schemas['CreateProductDto'],
  'slug' | 'description'
> & {
  slug?: string;
  description?: string | null;
};

interface RequestBodyOverrides {
  '/api/v1/products/{productId}/variants': {
    post: Omit<Schemas['CreateProductVariantDto'], VariantNumbers | 'status'> &
      Partial<Record<VariantNumbers, number | null>>;
  };
  '/api/v1/products/{productId}/variants/{variantId}': {
    patch: Omit<
      Schemas['UpdateProductVariantDto'],
      VariantNumbers | 'expectedVersion'
    > &
      Partial<Record<VariantNumbers, number | null>> & {
        expectedVersion: number;
      };
  };
  '/api/v1/products': { post: ProductDraftFields };
  '/api/v1/products/setup': {
    post: ProductDraftFields &
      Pick<Schemas['CreateProductSetupDto'], 'variants'>;
  };
  '/api/v1/products/{productId}': {
    patch: { name?: string; description?: string | null };
  };
  '/api/v1/categories': {
    post: Omit<Schemas['CreateCategoryDto'], 'description' | 'slug'> & {
      description?: string | null;
      slug?: string;
    };
  };
  '/api/v1/categories/{categoryId}': {
    patch: Omit<Schemas['UpdateCategoryDto'], 'description'> & {
      description?: string | null;
    };
  };
}

interface ResponseOverrides {
  '/api/v1/platform/assistant/commands': {
    post: ApiSuccess<AssistantResult>;
  };
  '/api/v1/stores/me/assistant/commands': {
    post: ApiSuccess<AssistantResult>;
  };
  '/api/v1/notifications/preferences': {
    get: ApiSuccess<{ items: NotificationPreference[] }>;
  };
  '/api/v1/platform/plans': {
    get: ApiSuccess<{
      items: PlatformPlan[];
      pageInfo: { nextCursor: string | null; hasNextPage: boolean };
    }>;
    post: ApiSuccess<Pick<PlatformPlan, 'id' | 'code' | 'provisioningStatus'>>;
  };
  '/api/v1/platform/plans/{id}': { get: ApiSuccess<PlatformPlan> };
  '/api/v1/platform/stores': {
    get: ApiSuccess<{
      items: PlatformStore[];
      pageInfo: { nextCursor: string | null; hasNextPage: boolean };
    }>;
  };
  '/api/v1/platform/stores/{storeId}': { get: ApiSuccess<PlatformStore> };
  '/api/v1/platform/stores/{storeId}/members': {
    get: ApiSuccess<StoreMember[]>;
  };
  '/api/v1/platform/stores/{storeId}/membership-summary': {
    get: ApiSuccess<PlatformStoreMembershipSummary>;
  };
  '/api/v1/platform/stores/{storeId}/suspend': {
    post: ApiSuccess<PlatformStore>;
  };
  '/api/v1/platform/stores/{storeId}/reactivate': {
    post: ApiSuccess<PlatformStore>;
  };
  '/api/v1/platform/users': {
    get: ApiSuccess<{ users: PlatformUser[]; total: number }>;
    post: ApiSuccess<{ user: PlatformUser }>;
  };
  '/api/v1/platform/users/{userId}': {
    get: ApiSuccess<PlatformUser>;
    patch: ApiSuccess<PlatformUser>;
  };
  '/api/v1/platform/users/{userId}/sessions': {
    get: ApiSuccess<{ sessions: PlatformUserSession[] }>;
  };
  '/api/v1/platform/impersonation/{userId}': {
    post: ApiSuccess<Session>;
  };
  '/api/v1/platform/impersonation/current': {
    delete: ApiSuccess<Session>;
  };
  '/api/v1/stores/me/members': {
    get: ApiSuccess<{ members: StoreMember[]; total: number }>;
  };
  '/api/v1/stores/me/invitations': { get: ApiSuccess<StoreInvitation[]> };
  '/api/v1/stores/invitations': { get: ApiSuccess<StoreInvitation[]> };
  '/api/v1/stores/invitations/{invitationId}': {
    get: ApiSuccess<StoreInvitationDetail>;
  };
  '/api/v1/plans': {
    get: ApiSuccess<{
      items: PublicPlan[];
      pageInfo: { nextCursor: string | null; hasNextPage: boolean };
    }>;
  };
  '/api/v1/plans/{code}': { get: ApiSuccess<PublicPlan> };
  '/api/v1/subscriptions/current': {
    get: ApiSuccess<StoreSubscription | null>;
  };
  '/api/v1/subscriptions/checkout': {
    post: ApiSuccess<{ sessionId: string; url: string }>;
  };
  '/api/v1/subscriptions/portal': { post: ApiSuccess<{ url: string }> };
  '/api/v1/products': { post: ApiSuccess<ProductContent> };
  '/api/v1/products/setup': { post: ApiSuccess<ManagedProduct> };
  '/api/v1/products/{productId}': {
    get: ApiSuccess<ManagedProduct>;
    patch: ApiSuccess<ProductContent>;
  };
  '/api/v1/products/{productId}/categories': {
    put: ApiSuccess<ManagedProduct>;
  };
  '/api/v1/products/{productId}/status': { patch: ApiSuccess<ProductContent> };
  '/api/v1/products/{productId}/images': {
    get: ApiSuccess<ManagedProductImage[]>;
  };
  '/api/v1/categories': {
    get: ApiSuccess<CategoryPage>;
  };
  '/api/v1/categories/{categoryId}': {
    get: ApiSuccess<ManagedCategory>;
  };
  '/api/v1/stores': { post: ApiSuccess<StoreProfile> };
  '/api/v1/stores/me': {
    get: ApiSuccess<StoreProfile>;
    patch: ApiSuccess<StoreProfile>;
  };
  '/api/v1/auth/get-session': { get: Session | null };
  '/api/v1/auth/list-accounts': { get: LinkedAccount[] };
  '/api/v1/auth/link-social': { post: { url: string } };
  '/api/v1/auth/list-sessions': { get: AccountSession[] };
  '/api/v1/auth/sign-in': {
    post: { redirect: boolean; token: string; url?: string; user: SessionUser };
  };
  '/api/v1/auth/sign-in-social': {
    post:
      | { redirect: boolean; url: string }
      | {
          redirect: false;
          url?: undefined;
          token: string;
          user: SessionUser;
        };
  };
  '/api/v1/auth/sign-out': { post: { success: boolean } };
  '/api/v1/users/profile': {
    get: ApiSuccess<{ sessionUser: SessionUser }>;
    patch: ApiSuccess<null>;
  };
}

export type ApiHttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';
export type ApiPath = keyof paths & `/api/v1/${string}`;
export type ApiMethod<P extends ApiPath> = {
  [M in ApiHttpMethod]: NonNullable<paths[P][M]> extends never ? never : M;
}[ApiHttpMethod];
type Operation<P extends ApiPath, M extends ApiMethod<P>> = NonNullable<
  paths[P][M]
>;

// Swagger omits the nested filter operands from the generic list query.
type PlatformStoreListQuery = Omit<
  NonNullable<
    Operation<'/api/v1/platform/stores', 'get'>['parameters']['query']
  >,
  'filter'
> & {
  filter?: {
    name?: { eq?: string; ne?: string };
    slug?: { eq?: string; ne?: string; in?: string[] };
    status?: {
      eq?: PlatformStore['status'];
      ne?: PlatformStore['status'];
      in?: PlatformStore['status'][];
    };
    createdAt?: StoreDateFilter;
    updatedAt?: StoreDateFilter;
  };
};

type StoreDateFilter = Partial<Record<'gt' | 'gte' | 'lt' | 'lte', string>>;

type PublicCommentListQuery = Omit<
  NonNullable<
    Operation<
      '/api/v1/stores/{storeSlug}/products/{productSlug}/comments',
      'get'
    >['parameters']['query']
  >,
  'filter'
> & { filter?: { userId: { eq: string } } };

type QueryOverrides = {
  '/api/v1/platform/stores': PlatformStoreListQuery | undefined;
  '/api/v1/stores/{storeSlug}/products/{productSlug}/comments':
    | PublicCommentListQuery
    | undefined;
};

type Property<T, K extends PropertyKey> = K extends keyof T ? T[K] : never;

type OperationQuery<
  P extends ApiPath,
  M extends ApiMethod<P>,
> = P extends keyof QueryOverrides
  ? QueryOverrides[P]
  : Property<Property<Operation<P, M>, 'parameters'>, 'query'>;

type Input<K extends string, T> = undefined extends T
  ? { [P in K]?: Exclude<T, undefined> }
  : { [P in K]: T };
type OptionalInput<K extends string, T> = [T] extends [never]
  ? { [P in K]?: never }
  : Input<K, T>;
type RequestBody<T, Content = Property<NonNullable<T>, 'content'>> = [
  Content,
] extends [never]
  ? never
  : 'multipart/form-data' extends keyof Content
    ? FormData | Extract<T, undefined>
    : Property<Content, 'application/json'> | Extract<T, undefined>;

type OperationBody<P extends ApiPath, M extends ApiMethod<P>> =
  Property<Property<RequestBodyOverrides, P>, M> extends infer Override
    ? [Override] extends [never]
      ? RequestBody<Property<Operation<P, M>, 'requestBody'>>
      : Override
    : never;

export type ApiOptions<
  P extends ApiPath,
  M extends ApiMethod<P>,
> = OptionalInput<
  'params',
  Property<Property<Operation<P, M>, 'parameters'>, 'path'>
> &
  OptionalInput<'query', OperationQuery<P, M>> &
  OptionalInput<'body', OperationBody<P, M>> & {
    headers?: HeadersInit;
    signal?: AbortSignal;
  } & {
    reloadSessionAt?: P extends
      | '/api/v1/platform/impersonation/{userId}'
      | '/api/v1/platform/impersonation/current'
      ? '/' | '/admin/users'
      : never;
  };

export type ApiArguments<P extends ApiPath, M extends ApiMethod<P>> =
  {} extends ApiOptions<P, M>
    ? [options?: ApiOptions<P, M>]
    : [options: ApiOptions<P, M>];

type NormalizeEnvelope<T> =
  T extends components['schemas']['SuccessResponseDto']
    ? ApiSuccess<
        'data' extends keyof T ? Exclude<T['data'], undefined> | null : unknown
      >
    : T;

type SuccessBody<Responses> = {
  [Status in keyof Responses]: Status extends number
    ? `${Status}` extends `2${string}`
      ? Status extends 204 | 205
        ? undefined
        : Property<
              Property<NonNullable<Responses[Status]>, 'content'>,
              'application/json'
            > extends infer Json
          ? [Json] extends [never]
            ? unknown
            : NormalizeEnvelope<Json>
          : never
      : never
    : never;
}[keyof Responses];

export type ApiBody<P extends ApiPath, M extends ApiMethod<P>> =
  Property<Property<ResponseOverrides, P>, M> extends infer Override
    ? [Override] extends [never]
      ? SuccessBody<Property<Operation<P, M>, 'responses'>>
      : Override
    : never;

export interface ApiResult<T> {
  status: number;
  headers: Headers;
  body: T;
}
