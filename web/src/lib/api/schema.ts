export interface paths {
    "/api/v1/auth/account-info": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get linked account information
         * @description Retrieve provider account information for the signed-in user.
         */
        get: operations["AccountController_accountInfo_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get configured social sign-in and SMS capabilities */
        get: operations["AuthenticationController_getCapabilities_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/change-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request an email change
         * @description Request a new email address for the signed-in user. Complete the verification email flow to confirm the change.
         */
        post: operations["EmailController_changeEmail_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Change the current password
         * @description Provide the current and new passwords. Set revokeOtherSessions to true to sign out other sessions.
         */
        post: operations["PasswordController_changePassword_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/error": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read an OAuth failure
         * @description Return a JSON object containing code and message from an OAuth failure. No session is required.
         */
        get: operations["AuthenticationController_error_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/forget-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request a password-reset email (alias)
         * @description Alias of request-password-reset.
         */
        post: operations["PasswordController_forgetPassword_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/get-access-token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Get a provider access token
         * @description Retrieve an OAuth access token for a linked provider account belonging to the signed-in user.
         */
        post: operations["AccountController_getAccessToken_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/get-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the current session
         * @description Return the current user and session, or null when no valid session exists. This endpoint can be called without signing in.
         */
        get: operations["SessionController_getSession_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/link-social": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Link a social account
         * @description Start linking a Google or GitHub account to the signed-in user. Complete the returned OAuth flow in a browser.
         */
        post: operations["AccountController_linkSocialAccount_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/list-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List linked accounts
         * @description List authentication accounts linked to the signed-in user.
         */
        get: operations["AccountController_listUserAccounts_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/list-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List active sessions
         * @description List active sessions belonging to the signed-in user.
         */
        get: operations["SessionController_listSessions_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/ok": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Check authentication availability
         * @description Return the authentication service status. No session is required.
         */
        get: operations["AuthenticationController_ok_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh-token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresh a provider token
         * @description Refresh the OAuth token for a provider account belonging to the signed-in user. This does not refresh the application session.
         */
        post: operations["AccountController_refreshToken_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/request-password-reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request a password-reset email
         * @description Request a reset link for the supplied email. Use the email flow to obtain a token, then call reset-password.
         */
        post: operations["PasswordController_requestPasswordReset_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset a password using an email token
         * @description Submit the reset token and new password received through the password-reset email flow.
         */
        post: operations["PasswordController_resetPassword_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/revoke-other-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign out all other sessions
         * @description Invalidate your other sessions while keeping the current session active.
         */
        post: operations["SessionController_revokeOtherSessions_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/revoke-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Revoke a specific session
         * @description Invalidate one of your sessions using its token from list-sessions.
         */
        post: operations["SessionController_revokeSession_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/send-verification-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request an email-verification link
         * @description Send a verification link to the supplied email address. Open that link before signing in with email and password.
         */
        post: operations["EmailController_sendVerificationEmail_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sign-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign in with email and password
         * @description Sign in with a verified email address. A successful response sets the HttpOnly session cookie; preserve it for subsequent API requests.
         */
        post: operations["AuthenticationController_signInEmail_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sign-in-social": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start social sign-in
         * @description Start Google or GitHub authentication. Open the returned provider URL in a browser to complete sign-in.
         */
        post: operations["AuthenticationController_signInSocial_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sign-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign out of the current session
         * @description Invalidate the current session and clear its authentication cookies.
         */
        post: operations["AuthenticationController_signOut_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sign-up": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create an account
         * @description Register using a name, email, and password. Email verification is required before email/password sign-in.
         */
        post: operations["AuthenticationController_signUpEmail_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/unlink-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Unlink an authentication account
         * @description Remove a linked provider account from the signed-in user, subject to account-linking restrictions.
         */
        post: operations["AccountController_unlinkAccount_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/update-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Update additional session fields
         * @description No writable additional session fields are currently configured; Better Auth rejects empty updates.
         */
        post: operations["SessionController_updateSession_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/verify-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Verify an email address
         * @description Open the link delivered by the verification email. Supply its token; callbackURL optionally redirects after verification.
         */
        get: operations["EmailController_verifyEmail_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/verify-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verify the current password
         * @description Check the password of the signed-in user without changing it.
         */
        post: operations["PasswordController_verifyPassword_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SharedCatalogController_read_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CategoriesController_list_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories/{categoryId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CategoriesController_get_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/health/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Liveness probe
         * @description Checks whether the process itself is alive and within memory limits. Does not check external dependencies (database, cache, queue). Used by orchestrators to decide whether to restart the container.
         */
        get: operations["HealthController_live_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/health/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Readiness probe
         * @description Checks whether the application is ready to serve traffic by verifying connectivity to Postgres, Redis, and the BullMQ queue connection. Used by orchestrators and load balancers to decide whether to route traffic to this instance.
         */
        get: operations["HealthController_ready_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/marketplace/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List marketplace category shortcuts */
        get: operations["MarketplaceController_categories_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/marketplace/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Browse recent Products or filter by catalog category and variant values */
        get: operations["MarketplaceController_browseProducts_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/marketplace/products/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Search published Products across active Stores */
        get: operations["PublicProductSearchController_marketplace_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/marketplace/stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Browse active Stores */
        get: operations["MarketplaceController_stores_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List visible inbox messages
         * @description Newest first by occurredAt and ID. Default excludes archived messages; deleted and messages older than 90 days are always excluded, including unread messages. Cursor must retain its original filters.
         */
        get: operations["NotificationsController_list_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a visible notification without marking it read
         * @description Foreign or inaccessible IDs return 404. Invitation status reflects current state; null means the invitation is unavailable.
         */
        get: operations["NotificationsController_get_v1"];
        put?: never;
        post?: never;
        /**
         * Soft-delete a visible notification
         * @description Does not cancel email delivery. Updates recipient tombstone to prevent resurrection.
         */
        delete: operations["NotificationsController_delete_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Archive or restore a visible notification
         * @description Restoring an unread message returns it to unread counts. Deleted messages cannot be restored.
         */
        patch: operations["NotificationsController_archive_v1"];
        trace?: never;
    };
    "/api/v1/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Idempotently mark a visible notification read */
        patch: operations["NotificationsController_read_v1"];
        trace?: never;
    };
    "/api/v1/notifications/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get effective email preferences, overrides and mandatory policy */
        get: operations["NotificationsController_getPreferences_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Atomically update email preferences
         * @description Unsupported keys, duplicate keys and mandatory disable attempts reject the whole batch. null removes an override. Store scope requires current membership or customer/invitation history.
         */
        patch: operations["NotificationsController_updatePreferences_v1"];
        trace?: never;
    };
    "/api/v1/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mark all visible non-archived messages read
         * @description Returns affected count. Messages committed after the statement snapshot remain unread.
         */
        post: operations["NotificationsController_readAll_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Stream generic inbox changes
         * @description Refetch inbox/count on connection, reconnect and every 60 seconds. No replay or Last-Event-ID support. Five connections per User across replicas; heartbeat every 25 seconds. 429 at capacity, 503 when Redis is unavailable.
         */
        get: operations["NotificationStreamController_open_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Count visible unread, non-archived messages */
        get: operations["NotificationsController_count_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List plans available for new subscriptions */
        get: operations["PublicPlansController_listActivePlans_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/plans/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an active plan by code */
        get: operations["PublicPlansController_getActivePlanByCode_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/analysis/{report}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["PlatformAnalysisController_report_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/analysis/store-subscription/{storeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["PlatformAnalysisController_subscription_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/assistant/commands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit a command to the Platform AI Assistant */
        post: operations["PlatformAssistantController_executeCommand_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List platform audit events */
        get: operations["PlatformAuditController_list_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/catalog/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["PlatformCatalogController_createCategory_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/catalog/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["PlatformCatalogController_deleteCategory_v1"];
        options?: never;
        head?: never;
        patch: operations["PlatformCatalogController_renameCategory_v1"];
        trace?: never;
    };
    "/api/v1/platform/catalog/categories/{id}/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["PlatformCatalogController_allowOption_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/catalog/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["PlatformCatalogController_createOption_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/catalog/options/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["PlatformCatalogController_renameOption_v1"];
        trace?: never;
    };
    "/api/v1/platform/catalog/options/{id}/values": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["PlatformCatalogController_createValue_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/catalog/values/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["PlatformCatalogController_renameValue_v1"];
        trace?: never;
    };
    "/api/v1/platform/impersonation/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Begin a short-lived user impersonation session */
        post: operations["PlatformImpersonationController_impersonateUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/impersonation/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Stop the current impersonation session */
        delete: operations["PlatformImpersonationController_stopImpersonating_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all plans for platform oversight */
        get: operations["PlatformPlansController_listPlans_v1"];
        put?: never;
        /**
         * Create a plan
         * @description Creates an inactive pending plan and schedules its Stripe product and prices for asynchronous provisioning. Activate the plan separately once provisioning is ready.
         */
        post: operations["PlatformPlansController_createPlan_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a plan for platform oversight */
        get: operations["PlatformPlansController_getPlan_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update a plan */
        patch: operations["PlatformPlansController_updatePlan_v1"];
        trace?: never;
    };
    "/api/v1/platform/plans/{id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Activate a plan
         * @description Makes a fully provisioned plan available for new subscriptions. At least one active provisioned price is required.
         */
        post: operations["PlatformPlansController_activatePlan_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans/{id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Deactivate a plan
         * @description Hides the plan from new subscriptions and archives its Stripe product without affecting existing subscriptions.
         */
        post: operations["PlatformPlansController_deactivatePlan_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans/{id}/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add a recurring price to a plan */
        post: operations["PlanPricesController_addPlanPrice_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans/{id}/prices/{priceId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Deactivate a plan price
         * @description Stops offering the price to new subscriptions without affecting existing subscriptions.
         */
        post: operations["PlanPricesController_deactivatePlanPrice_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/plans/{id}/provisioning/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry failed plan provisioning
         * @description Resets a non-ready plan to pending and schedules another provisioning attempt.
         */
        post: operations["PlatformPlansController_retryPlanProvisioning_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all Stores for platform oversight */
        get: operations["PlatformStoresController_listStores_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores/{storeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Inspect a Store through platform oversight */
        get: operations["PlatformStoresController_getStore_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores/{storeId}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Store members for platform oversight */
        get: operations["PlatformStoresController_listMembers_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores/{storeId}/membership-summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Store membership summary for platform oversight */
        get: operations["PlatformStoresController_getMembershipSummary_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores/{storeId}/reactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reactivate a Store through platform oversight */
        post: operations["PlatformStoresController_reactivateStore_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/stores/{storeId}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Suspend a Store through platform oversight */
        post: operations["PlatformStoresController_suspendStore_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List platform users */
        get: operations["PlatformUsersController_listUsers_v1"];
        put?: never;
        /** Create a platform user account */
        post: operations["PlatformUsersController_createUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a platform user */
        get: operations["PlatformUsersController_getUser_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update approved platform user profile fields */
        patch: operations["PlatformUsersController_updateUser_v1"];
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/ban": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Ban a platform user and revoke their sessions */
        post: operations["PlatformUsersController_banUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Deactivate a platform user account */
        post: operations["PlatformUsersController_deactivateUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/password-reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Email a password-reset link to a platform user */
        post: operations["PlatformUsersController_requestPasswordReset_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/reactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reactivate a platform user account */
        post: operations["PlatformUsersController_reactivateUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/role": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Replace a platform user role */
        put: operations["PlatformUsersController_setRole_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a platform user sessions */
        get: operations["PlatformUsersController_listUserSessions_v1"];
        put?: never;
        post?: never;
        /** Revoke all sessions for a platform user */
        delete: operations["PlatformUsersController_revokeUserSessions_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/sessions/{sessionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke one session for a platform user */
        delete: operations["PlatformUsersController_revokeUserSession_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/users/{userId}/unban": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Remove a platform user ban */
        post: operations["PlatformUsersController_unbanUser_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List owner Products
         * @description Returns a cursor-paginated catalog. Search matches names; status is filtered with filter[status][eq|ne|in]. Archived Products are excluded unless status is explicitly filtered.
         */
        get: operations["ProductsController_listProducts_v1"];
        put?: never;
        /** Create a draft Product */
        post: operations["ProductsController_createProduct_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an owner Product aggregate */
        get: operations["ProductsController_getProduct_v1"];
        put?: never;
        post?: never;
        /**
         * Archive a Product and all of its active Variants
         * @description Archival is terminal and idempotent. Active Variants are archived atomically with the Product.
         */
        delete: operations["ProductsController_archiveProduct_v1"];
        options?: never;
        head?: never;
        /**
         * Update mutable Product content
         * @description Updates name and/or description. Slug and lifecycle fields are immutable.
         */
        patch: operations["ProductsController_updateProduct_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/catalog-category": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Select a shared catalog category */
        put: operations["ProductsController_selectCatalogCategory_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create one comment on a published product
         * @description Requires Idempotency-Key. Retrying the same normalized request and key returns the original creation result.
         */
        post: operations["CommentsController_create_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/comments/{commentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete your comment */
        delete: operations["CommentsController_delete_v1"];
        options?: never;
        head?: never;
        /** Edit your comment */
        patch: operations["CommentsController_update_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/images": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Product gallery images */
        get: operations["ProductImagesController_listImages_v1"];
        put?: never;
        /** Add an image to a Product gallery */
        post: operations["ProductImagesController_addImage_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/images/{imageId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a Product gallery image */
        delete: operations["ProductImagesController_deleteImage_v1"];
        options?: never;
        head?: never;
        /** Update Product image alt text */
        patch: operations["ProductImagesController_updateImage_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/images/bulk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add multiple images to a Product gallery */
        post: operations["ProductImagesController_addImages_v1"];
        /** Delete multiple Product gallery images */
        delete: operations["ProductImagesController_deleteImages_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/images/order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Reorder every Product gallery image */
        put: operations["ProductImagesController_reorderImages_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a Product option graph and Variant assignments */
        get: operations["ProductOptionsController_getOptions_v1"];
        put?: never;
        /** Select a catalog option for a draft Product */
        post: operations["ProductOptionsController_createOption_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/options/{optionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete an unused option from a draft Product */
        delete: operations["ProductOptionsController_deleteOption_v1"];
        options?: never;
        head?: never;
        /** Link a legacy option on a draft Product */
        patch: operations["ProductOptionsController_updateOption_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/options/{optionId}/values": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Select a catalog value for a draft Product */
        post: operations["ProductOptionsController_createValue_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/options/{optionId}/values/{valueId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete an unused option value from a draft Product */
        delete: operations["ProductOptionsController_deleteValue_v1"];
        options?: never;
        head?: never;
        /** Replace a selected option value on a draft Product */
        patch: operations["ProductOptionsController_updateValue_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/options/{optionId}/values/order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Reorder every value of an option */
        put: operations["ProductOptionsController_reorderValues_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Publish a complete Product or return it to draft
         * @description Publishing validates the locked Product aggregate. Repeating its current status is idempotent.
         */
        patch: operations["ProductsController_updateProductStatus_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/variants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List owner Variants for a Product */
        get: operations["ProductVariantsController_listVariants_v1"];
        put?: never;
        /** Create the default Variant for a draft simple Product */
        post: operations["ProductVariantsController_createVariant_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/variants/{variantId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an owner Variant */
        get: operations["ProductVariantsController_getVariant_v1"];
        put?: never;
        post?: never;
        /**
         * Archive a Variant
         * @description Archival is terminal. The expected version prevents stale active Variant archives; repeating an archive is idempotent.
         */
        delete: operations["ProductVariantsController_archiveVariant_v1"];
        options?: never;
        head?: never;
        /** Update mutable Variant fields */
        patch: operations["ProductVariantsController_updateVariant_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/variants/{variantId}/barcode": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a Variant barcode as Code 128 text */
        get: operations["ProductVariantsController_getBarcode_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{productId}/variants/{variantId}/inventory": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update a Variant inventory policy and balance */
        patch: operations["ProductVariantsController_updateInventory_v1"];
        trace?: never;
    };
    "/api/v1/products/{productId}/variants/{variantId}/option-values": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Replace one draft Variant’s option-value selections */
        put: operations["ProductVariantsController_replaceOptionValues_v1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/setup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a draft Product with its options, values, and Variants
         * @description Creates the Product catalog graph atomically. Image uploads remain separate and are required before publishing.
         */
        post: operations["ProductsController_createProductSetup_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a new store */
        post: operations["StoreOwnerController_createStore_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeId}/cart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the shopper’s current Cart for one Store
         * @description Returns a synthetic empty Cart with id null and version 0 without writing. Current catalog price and availability are shown for retained unavailable lines.
         */
        get: operations["getStoreCart"];
        put?: never;
        post?: never;
        /**
         * Delete the shopper’s entire Store Cart
         * @description Deletes only the current shopper’s Cart for this Store. Empty version-0 deletion is a no-op and returns the synthetic empty Cart.
         */
        delete: operations["deleteStoreCart"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeId}/cart/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start checkout from an accepted quote
         * @description Requires Idempotency-Key. COD atomically places one unpaid Order. Online checkout returns a hosted Stripe URL when ready, or a recoverable creating attempt while provider work is pending.
         */
        post: operations["startCheckout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeId}/cart/items/{variantId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Set a Cart item’s absolute quantity
         * @description Creates a Cart only for version 0 on the first addition. Quantity is absolute, never incremental. Actual changes allocate a new non-repeating Cart revision; no-op writes preserve revision and activity time.
         */
        put: operations["putStoreCartItem"];
        post?: never;
        /**
         * Remove one item from a Store Cart
         * @description Removal is allowed when the Store or catalog line is unavailable. A missing line at the current version is a no-op; removing the final line deletes the persisted Cart and returns the synthetic empty Cart.
         */
        delete: operations["deleteStoreCartItem"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeId}/cart/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Review a five-minute immutable checkout quote
         * @description Requires a verified email, verified account phone, owned Saved Address, and a serviceable Cart. Available methods are configured per Store.
         */
        post: operations["createCheckoutQuote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeId}/checkout-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read effective checkout options for a Store
         * @description Any authenticated shopper may read this. It uses the requested Store, requires no Store membership or active organization, and never exposes payment-account details. Online is offered when enabled and the connected account is ready.
         */
        get: operations["getStoreCheckoutOptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/catalog/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List shared categories used by published Store Products */
        get: operations["PublicProductsController_listCatalogCategories_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["PublicCategoriesController_list_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/categories/{categorySlug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["PublicCategoriesController_get_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/categories/{categorySlug}/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Browse published Products in a Category */
        get: operations["PublicCategoriesController_products_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Browse published Products for an active Store
         * @description Each Product includes its first ordered gallery image. Supports cursor pagination, name search, and sorting by createdAt, updatedAt, or name.
         */
        get: operations["PublicProductsController_listPublishedProducts_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/products/{productSlug}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List comments on a published product
         * @description Cursor pagination with limit, cursor, sort, and fields. Supports filter[userId][eq]. Defaults to newest first.
         */
        get: operations["CommentsController_list_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/products/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a published Product by slug
         * @description Returns the storefront Product aggregate for an active Store. Missing, inactive, draft, and archived resources are all reported as not found.
         */
        get: operations["PublicProductsController_getPublishedProduct_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/search/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Search published Products in an active Store */
        get: operations["PublicProductSearchController_storefront_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/storefront": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read public branding and effective checkout options for an active Store */
        get: operations["getStorefront"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/{storeSlug}/views": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Record a signed-in storefront visit */
        post: operations["recordStorefrontView"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List invitations received by the current user */
        get: operations["StoreInvitationsController_listUserInvitations_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/invitations/{invitationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a store invitation received by the current user */
        get: operations["StoreInvitationsController_getInvitation_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/invitations/{invitationId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Accept a store invitation */
        post: operations["StoreInvitationsController_acceptInvitation_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/invitations/{invitationId}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reject a store invitation */
        post: operations["StoreInvitationsController_rejectInvitation_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my store */
        get: operations["StoreOwnerController_getStore_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update my store */
        patch: operations["StoreOwnerController_updateStore_v1"];
        trace?: never;
    };
    "/api/v1/stores/me/access": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the current user store membership */
        get: operations["StoreMembershipController_getAccess_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/analysis/{report}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["StoreAnalysisController_report_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/assistant/commands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["StoreAssistantController_executeCommand_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/checkout-settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Store checkout settings
         * @description Owner or manager of the active organization. An unconfigured Store returns synthetic version-0 defaults without creating a row; cached online readiness is returned without a Stripe refresh.
         */
        get: operations["getStoreCheckoutSettings"];
        /**
         * Replace Store checkout settings
         * @description Owner only. This full replacement requires every writable field. Version 0 atomically creates settings; later writes require the stored version and increment it once. Online payment may be desired before it is ready.
         */
        put: operations["updateStoreCheckoutSettings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Close my store */
        post: operations["StoreOwnerController_closeStore_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/coupons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listStoreCoupons"];
        put?: never;
        post: operations["createStoreCoupon"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/coupons/{couponId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["deactivateStoreCoupon"];
        trace?: never;
    };
    "/api/v1/stores/me/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List pending invitations for the current store */
        get: operations["StoreMembershipController_listInvitations_v1"];
        put?: never;
        /** Invite a member to the current store */
        post: operations["StoreMembershipController_inviteMember_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/invitations/{invitationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Cancel a store invitation */
        delete: operations["StoreMembershipController_cancelInvitation_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/leave": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Leave the current store */
        post: operations["StoreMembershipController_leave_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload store logo */
        post: operations["StoreOwnerController_uploadStoreLogo_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List members of the current store */
        get: operations["StoreMembershipController_listMembers_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/members/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a member from the current store */
        delete: operations["StoreMembershipController_removeMember_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/members/{memberId}/role": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update a store member role */
        patch: operations["StoreMembershipController_updateMemberRole_v1"];
        trace?: never;
    };
    "/api/v1/stores/me/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Orders for the active Store
         * @description Membership-only context supports historical fulfillment for closed or suspended Stores.
         */
        get: operations["listStoreOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a Store Order */
        get: operations["getStoreOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancel a placed or preparing Order */
        post: operations["cancelStoreOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/deliver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark a shipped Order delivered; COD requires cashCollected true */
        post: operations["deliverStoreOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark a placed Order as preparing */
        post: operations["prepareStoreOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/refund/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Queue recovery of a failed full refund
         * @description Only failed full refunds are retryable. Pending or review-required payment operations never create another refund.
         */
        post: operations["retryStoreOrderRefund"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/return-to-store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm failed-delivery return and restore tracked stock once */
        post: operations["returnStoreOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/orders/{orderId}/ship": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Ship a preparing Order and consume held stock */
        post: operations["shipStoreOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/organization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the current store organization and members */
        get: operations["StoreMembershipController_getFullOrganization_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/payments/connection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read connected Store payment readiness
         * @description Owner or manager of the active organization. The Store need not be selling.
         */
        get: operations["getStorePaymentConnection"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/payments/onboarding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a hosted Stripe Connect onboarding link
         * @description Owner only. Replays reuse the Store account intent and may return a fresh link. On 503 retry with the same Idempotency-Key.
         */
        post: operations["createStorePaymentOnboarding"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/payments/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresh connected Store payment readiness from Stripe
         * @description Owner only. Repeatable; never creates a connected account.
         */
        post: operations["refreshStorePaymentConnection"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/me/products/{productId}/comments/{commentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a comment from the active store product */
        delete: operations["StoreCommentsController_delete_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/organization/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List stores the signed-in user belongs to */
        get: operations["StoreOrganizationController_listMyStores_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stores/organization/set-active": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Set or clear the current session active store organization */
        post: operations["StoreOrganizationController_setActiveOrganization_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subscriptions/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a Stripe subscription Checkout session */
        post: operations["SubscriptionsController_createCheckout_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subscriptions/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the current store subscription */
        get: operations["SubscriptionsController_getCurrent_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subscriptions/portal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a Stripe customer portal session */
        post: operations["SubscriptionsController_createPortal_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/account/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Deactivate the current user account
         * @description Deactivates the account of the currently authenticated user. This action will log the user out and clear their session cookie.
         */
        post: operations["AccountController_deactivateAccount_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/account/reactivate/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Confirm account reactivation
         * @description Confirms and completes account reactivation using the token sent to the user email.
         */
        get: operations["AccountController_confirmReactivation_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/account/reactivate/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request account reactivation
         * @description Sends a reactivation link to the provided email if the associated account exists and is currently deactivated. Always returns the same generic message regardless of whether the account exists, to avoid account enumeration.
         */
        post: operations["AccountController_requestReactivation_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/addresses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the current user’s saved addresses */
        get: operations["AddressesController_list_v1"];
        put?: never;
        /**
         * Save a delivery address for the current user
         * @description Retry a lost response with the same Idempotency-Key and body to return the originally saved address.
         */
        post: operations["AddressesController_create_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/addresses/{addressId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete one of the current user’s saved addresses */
        delete: operations["AddressesController_delete_v1"];
        options?: never;
        head?: never;
        /** Update one of the current user’s saved addresses */
        patch: operations["AddressesController_update_v1"];
        trace?: never;
    };
    "/api/v1/users/addresses/{addressId}/default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Set a saved address as the default delivery address */
        patch: operations["AddressesController_setDefault_v1"];
        trace?: never;
    };
    "/api/v1/users/me/carts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the shopper’s nonempty Store carts
         * @description Requires an active authenticated session. Reads do not create Cart rows; this list contains at most 20 nonempty carts.
         */
        get: operations["listMyCarts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/checkouts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the shopper checkout attempts */
        get: operations["listMyCheckoutAttempts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/checkouts/{attemptId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a shopper checkout attempt */
        get: operations["getMyCheckoutAttempt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/checkouts/{attemptId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel an unpaid hosted checkout attempt
         * @description Cancellation remains pending until Stripe confirms that the Session cannot still complete.
         */
        post: operations["cancelMyCheckoutAttempt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List saved products across all stores */
        get: operations["listMyFavorites"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/favorites/{productId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Save a product to Favorites */
        put: operations["addFavorite"];
        post?: never;
        /** Remove a saved product */
        delete: operations["removeFavorite"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the shopper Orders */
        get: operations["listMyOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read immutable shopper Order details */
        get: operations["getMyOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancel a placed shopper Order */
        post: operations["cancelMyOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove the current phone number */
        delete: operations["PhoneController_remove_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone/change/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Verify and change the current phone number */
        post: operations["PhoneController_confirmChange_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone/change/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send an OTP to a new phone number */
        post: operations["PhoneController_requestChange_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone/password-reset/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reset a password using a phone OTP */
        post: operations["PhoneController_resetPassword_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone/password-reset/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send a password-reset OTP to a verified phone number */
        post: operations["PhoneController_requestPasswordReset_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/phone/sign-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sign in with a phone number and password */
        post: operations["PhoneController_signIn_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the current user profile and phone status */
        get: operations["UsersController_getProfile_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update the current user profile
         * @description Updates profile fields (e.g. name) for the currently authenticated user.
         */
        patch: operations["UsersController_updateProfile_v1"];
        trace?: never;
    };
    "/api/v1/users/profile/image": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload a profile image
         * @description Uploads and sets a new profile image for the currently authenticated user, replacing any existing one.
         */
        post: operations["UsersController_uploadProfileImage_v1"];
        /**
         * Delete the current profile image
         * @description Removes the profile image of the currently authenticated user, if one exists.
         */
        delete: operations["UsersController_deleteProfileImage_v1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/stripe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["StripeWebhookController_receive_v1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/stripe-connect": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Receive a signed Stripe Connect event
         * @description No session required. Requires the original signed raw JSON body. Account lifecycle events are processed here; purchase/refund/dispute receipts are retained for later payment handlers. Use Stripe sandbox delivery rather than unsigned Swagger requests.
         */
        post: operations["receiveStripeConnectWebhook"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ActiveCheckoutResponseDto: {
            /** Format: uuid */
            attemptId: string;
            /** Format: date-time */
            expiresAt?: Record<string, never> | null;
            /** @example pending */
            status: string;
        };
        AddressListResponseDto: {
            items: components["schemas"]["AddressResponseDto"][];
        };
        AddressResponseDto: {
            addressLine1: string;
            addressLine2?: string | null;
            city: string;
            /** @example EG */
            countryCode: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: uuid */
            id: string;
            isDefault: boolean;
            label: string;
            postalCode?: string | null;
            recipientName: string;
            /** @example +201234567890 */
            recipientPhone: string;
            region?: string | null;
            /** Format: date-time */
            updatedAt: string;
        };
        AnalysisChartDto: {
            currency?: string;
            description: string;
            /** @enum {string} */
            kind: "bars" | "horizontal" | "line";
            points: components["schemas"]["AnalysisPointDto"][];
            table?: string;
            title: string;
        };
        AnalysisMetricDto: {
            currency?: string;
            definition: string;
            /** @enum {string} */
            format?: "number" | "percent" | "money";
            label: string;
            previous?: number;
            /** @enum {string} */
            scope: "period" | "now";
            segment?: string;
            table?: string;
            value: number | null;
        };
        AnalysisPeriodDto: {
            days: number;
            end: string;
            start: string;
            through: string;
            zone: string;
        };
        AnalysisPointDto: {
            end?: string;
            label: string;
            partial?: boolean;
            segment?: string;
            start?: string;
            value: number;
        };
        AnalysisReportDto: {
            builtAt: string;
            chartCurrencies?: string[];
            charts: components["schemas"]["AnalysisChartDto"][];
            coverage: string[];
            coverageNotice?: string;
            currencies: string[];
            currency?: string;
            metrics: components["schemas"]["AnalysisMetricDto"][];
            period: components["schemas"]["AnalysisPeriodDto"];
            tables: components["schemas"]["AnalysisTableDto"][];
        };
        AnalysisRowDto: {
            cells: string[];
            id: string;
            label: string;
            productId?: string;
            storeId?: string;
            /** @enum {string} */
            target?: "store" | "subscription" | "order" | "product";
        };
        AnalysisSubscriptionDetailDto: {
            subscription: components["schemas"]["AnalysisSubscriptionDto"] | null;
        };
        AnalysisSubscriptionDto: {
            cancelAt: string | null;
            cancelAtPeriodEnd: boolean;
            id: string;
            interval: string;
            periodEnd: string | null;
            plan: string;
            status: string;
        };
        AnalysisTableDto: {
            columns: string[];
            id: string;
            page: number;
            pageSize: number;
            rows: components["schemas"]["AnalysisRowDto"][];
            segment?: string;
            title: string;
            total: number;
        };
        ArchiveProductVariantDto: {
            /** @description The Variant version currently held by the caller. */
            expectedVersion: number;
        };
        AssistantCommandDto: {
            /**
             * @description Duration in seconds when answering a temporary ban draft
             * @example 604800
             */
            banDurationSeconds?: number;
            /**
             * @description Natural-language command for the role-aware assistant
             * @example Invite a manager
             */
            command: string;
            /** Format: uuid */
            draftId?: string;
            /** @enum {string} */
            mode?: "start" | "answer" | "confirm" | "cancel";
            /** @example Africa/Cairo */
            timeZone?: string;
        };
        AttemptResponseDto: {
            allowedActions: string[];
            /** Format: uuid */
            attemptId: string;
            /** Format: date-time */
            createdAt: string;
            currency: string;
            /** Format: date-time */
            expiresAt: string | null;
            /** Format: uuid */
            orderId: string | null;
            paymentMethod: string;
            paymentReviewRequired: boolean;
            paymentUrl: string | null;
            status: string;
            /** Format: uuid */
            storeId: string;
            storeName: string;
            total: number;
        };
        AuthCapabilitiesDto: {
            github: boolean;
            google: boolean;
            sms: boolean;
        };
        BanPlatformUserDto: {
            /** @description Ban duration in seconds; omit for a permanent ban */
            expiresIn?: number;
            /** @description Why this user is being banned */
            reason: string;
        };
        BulkDeleteProductImagesDto: {
            /** @description IDs of the product images to delete. */
            imageIds: string[];
        };
        CancelOrderDto: {
            reason?: string;
            version: number;
        };
        CartDetailResponseDto: {
            activeCheckout?: components["schemas"]["ActiveCheckoutResponseDto"] | null;
            /** @example usd */
            currency: string;
            /**
             * Format: uuid
             * @example null
             */
            id?: Record<string, never> | null;
            items: components["schemas"]["CartItemResponseDto"][];
            /**
             * Format: date-time
             * @example null
             */
            lastActivityAt?: Record<string, never> | null;
            /** Format: uuid */
            storeId: string;
            /** @example Linen Studio */
            storeName: string;
            /**
             * @description Informational current item subtotal in cents.
             * @example 5000
             */
            subtotal: number;
            version: number;
        };
        CartItemResponseDto: {
            /** @enum {string} */
            availability: "available" | "unavailable" | "insufficient_stock";
            /**
             * @description Current line total in cents.
             * @example 5000
             */
            lineTotal: number;
            /** @example T-shirt */
            name: string;
            /** Format: uuid */
            productId: string;
            quantity: number;
            /**
             * @description Current USD unit price in cents.
             * @example 2500
             */
            unitPrice: number;
            /** Format: uuid */
            variantId: string;
            /** @example Large / blue */
            variantTitle: string;
        };
        CartListResponseDto: {
            items: components["schemas"]["CartSummaryResponseDto"][];
        };
        CartSummaryResponseDto: {
            activeCheckout?: components["schemas"]["ActiveCheckoutResponseDto"] | null;
            /** @example usd */
            currency: string;
            /** Format: uuid */
            id: string;
            itemCount: number;
            /** Format: date-time */
            lastActivityAt: string;
            quantityCount: number;
            /** Format: uuid */
            storeId: string;
            /** @example 5000 */
            subtotal: number;
            version: number;
        };
        CartVersionDto: {
            /**
             * @description Current Cart revision. An empty synthetic Cart has version 0.
             * @example 0
             */
            version: number;
        };
        CatalogCategoryDto: {
            id: string;
            name: string;
            optionIds: string[];
            parentId: string | null;
            slug: string;
        };
        CatalogIdDto: {
            id: string;
        };
        CatalogLabelDto: {
            name: string;
        };
        CatalogOptionDto: {
            id: string;
            name: string;
            values: components["schemas"]["CatalogValueDto"][];
        };
        CatalogValueDto: {
            id: string;
            name: string;
        };
        CategoryListResponseDto: {
            items: components["schemas"]["CategoryResponseDto"][];
            pageInfo: {
                [key: string]: unknown;
            };
        };
        CategoryResponseDto: {
            archivedAt: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            name: string;
            position: number;
            productCount: number;
            publishedAt: Record<string, never> | null;
            slug: string;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
            /** Format: uuid */
            storeId: string;
            /** Format: date-time */
            updatedAt: string;
            version: number;
        };
        ChangeEmailDto: {
            callbackURL?: string;
            newEmail: string;
        };
        ChangePasswordDto: {
            /** Format: password */
            currentPassword: string;
            /** Format: password */
            newPassword: string;
            revokeOtherSessions?: boolean;
        };
        CheckoutAddressDto: {
            addressLine1: string;
            addressLine2: string | null;
            city: string;
            countryCode: string;
            postalCode: string | null;
            recipientName: string;
            recipientPhone: string;
            region: string | null;
        };
        CheckoutAttemptPageDto: {
            items: components["schemas"]["AttemptResponseDto"][];
            pageInfo: components["schemas"]["CheckoutAttemptPageInfoDto"];
        };
        CheckoutAttemptPageInfoDto: {
            hasNextPage: boolean;
            nextCursor: string | null;
        };
        CheckoutContactDto: {
            email: string;
            phoneNumber: string;
        };
        CheckoutItemDto: {
            lineTotal: number;
            name: string;
            /** Format: uuid */
            productId: string;
            quantity: number;
            unitPrice: number;
            /** Format: uuid */
            variantId: string;
            variantTitle: string;
        };
        CloseStoreDto: {
            /**
             * @description The reason for permanently closing the Store
             * @example I am no longer operating this business.
             */
            reason: string;
        };
        CommentContentDto: {
            content: string;
        };
        ConfirmPhoneChangeDto: {
            /**
             * @description Six-digit SMS verification code
             * @example 123456
             */
            code: string;
            /**
             * @description Phone number in E.164 format that received the code
             * @example +201234567890
             */
            phoneNumber: string;
        };
        CreateAddressDto: {
            /** @example 12 Tahrir Square */
            addressLine1: string;
            /** @example Flat 8 */
            addressLine2?: string | null;
            /** @example Cairo */
            city: string;
            /** @example EG */
            countryCode: string;
            /**
             * @description Makes this the user’s default delivery address.
             * @default false
             */
            isDefault: boolean;
            /** @example Home */
            label: string;
            /** @example 11511 */
            postalCode?: string | null;
            /** @example Ahmed Ali */
            recipientName: string;
            /**
             * @description Delivery contact phone number. It is separate from account-phone verification.
             * @example +201234567890
             */
            recipientPhone: string;
            /** @example Cairo */
            region?: string | null;
        };
        CreateBillingPortalDto: {
            /**
             * @description Absolute URL Stripe returns to after portal actions
             * @example https://app.example.com/settings/billing
             */
            returnUrl: string;
        };
        CreateCatalogCategoryDto: {
            name: string;
            parentId?: string;
        };
        CreateCheckoutQuoteDto: {
            /** Format: uuid */
            addressId: string;
            /** @example WELCOME10 */
            couponCode?: string;
            /** @enum {string} */
            paymentMethod: "cash_on_delivery" | "online";
            version: number;
        };
        CreatePlanDto: {
            /**
             * @description Unique lowercase identifier for the plan
             * @example professional
             */
            code: string;
            /**
             * @description Optional description of the plan
             * @example For growing businesses
             */
            description?: string;
            /**
             * @description Feature flags included with the plan
             * @example {
             *       "customDomain": true,
             *       "analytics": false
             *     }
             */
            features: {
                [key: string]: boolean;
            };
            /**
             * @description Numeric usage limits for the plan
             * @example {
             *       "products": 1000,
             *       "coupons": 1000,
             *       "categories": 1000
             *     }
             */
            limits: {
                [key: string]: number;
            };
            /**
             * @description Display name of the plan
             * @example Professional
             */
            name: string;
            /** @description At least one price for the plan */
            prices: components["schemas"]["CreatePlanPriceDto"][];
        };
        CreatePlanPriceDto: {
            /**
             * @description Price in the smallest unit of the currency
             * @example 2900
             */
            amount: number;
            /**
             * @description Currency for newly created plan prices. Defaults to USD.
             * @default usd
             * @enum {string}
             */
            currency: "usd";
            /**
             * @description Billing interval for the price
             * @example month
             * @enum {string}
             */
            interval: "month" | "year";
        };
        CreatePlatformUserDto: {
            /** @example user@example.com */
            email: string;
            /** @example Jane Doe */
            name: string;
            password: string;
            /** @description Why this account is being created */
            reason: string;
            /**
             * @default user
             * @enum {string}
             */
            role: "platformSuperAdmin" | "user";
        };
        CreateProductDto: {
            ageGroupValueId?: string | null;
            catalogCategoryId: string;
            description?: Record<string, never>;
            genderValueId?: string | null;
            /** @example Classic T-shirt */
            name: string;
            /** @example classic-t-shirt */
            slug?: Record<string, never>;
        };
        CreateProductOptionDto: {
            id: string;
        };
        CreateProductOptionValueDto: {
            id: string;
        };
        CreateProductSetupDto: {
            ageGroupValueId?: string | null;
            catalogCategoryId: string;
            description?: Record<string, never>;
            genderValueId?: string | null;
            /** @example Classic T-shirt */
            name: string;
            options?: components["schemas"]["CreateProductSetupOptionDto"][];
            /** @example classic-t-shirt */
            slug?: Record<string, never>;
            variants: components["schemas"]["CreateProductSetupVariantDto"][];
        };
        CreateProductSetupOptionDto: {
            catalogOptionId: string;
            /**
             * @description Client reference, unique within this setup request.
             * @example color
             */
            key: string;
            values: components["schemas"]["CreateProductSetupOptionValueDto"][];
        };
        CreateProductSetupOptionValueDto: {
            catalogValueId: string;
            /**
             * @description Client reference, unique across all setup option values.
             * @example red
             */
            key: string;
        };
        CreateProductSetupVariantDto: {
            compareAtPrice?: Record<string, never> | null;
            /**
             * @default tracked
             * @enum {string}
             */
            inventoryPolicy: "tracked" | "untracked";
            /** @description Required when inventoryPolicy is tracked */
            onHand?: number;
            /** @description One option-value client reference from every option. Omit or provide an empty array only for a product without options. */
            optionValueKeys?: string[];
            /** @description Positive minor currency units */
            price: number;
            weightGrams?: Record<string, never> | null;
        };
        CreateProductVariantDto: {
            /** @description Positive minor currency units, greater than price */
            compareAtPrice?: Record<string, never> | null;
            /**
             * @default tracked
             * @enum {string}
             */
            inventoryPolicy: "tracked" | "untracked";
            /** @description Required when inventoryPolicy is tracked */
            onHand?: number;
            /** @description One value ID for each current option, in the Product option order. Required for configurable Products. */
            optionValueIds?: string[];
            /** @description Positive minor currency units */
            price: number;
            /**
             * @default active
             * @enum {string}
             */
            status: "active" | "archived";
            weightGrams?: Record<string, never> | null;
        };
        CreateStoreCouponDto: {
            /** @example WELCOME10 */
            code: string;
            /** @enum {string} */
            discountType: "percentage" | "fixed";
            /** @description Whole percentage points or cents for a fixed discount. */
            discountValue: number;
            /** Format: date-time */
            expiresAt?: string;
            minimumSubtotal?: number;
            usageLimit?: number;
        };
        CreateStoreDto: {
            /**
             * @description Currency for new Store business data. Omit to use the USD-only default.
             * @default usd
             * @enum {string}
             */
            currency: "usd";
            /**
             * @description A brief description of the store (optional)
             * @example This is my awesome store
             */
            description?: string;
            /**
             * @description The name of the store
             * @example My Store
             */
            name: string;
            /**
             * @description The slug for the store (optional)
             * @example my-store
             */
            slug?: string;
        };
        CreateSubscriptionCheckoutDto: {
            /**
             * @description Absolute URL Stripe redirects to after canceled checkout
             * @example https://app.example.com/settings/billing?checkout=canceled
             */
            cancelUrl: string;
            /**
             * Format: uuid
             * @description Application plan-price ID
             */
            planPriceId: string;
            /**
             * @description Absolute URL Stripe redirects to after successful checkout
             * @example https://app.example.com/settings/billing?checkout=success
             */
            successUrl: string;
        };
        DeliverOrderDto: {
            /** @description Required and true for COD Orders; omit for online Orders. */
            cashCollected?: boolean;
            version: number;
        };
        ErrorResponseDto: {
            /** @example PAYMENT_PROVIDER_UNAVAILABLE */
            code?: string;
            /** @example f47ac10b-58cc-4372-a567-0e02b2c3d479 */
            correlationId: string;
            details?: {
                [key: string]: unknown;
            };
            /** @example Bad Request */
            error: string;
            /** @description Error message. Can be a single string or an array of validation errors. */
            message: string | string[];
            /** @example /api/v1/account/reactivate/confirm */
            path: string;
            /** @example 400 */
            statusCode: number;
            /** @example 2026-08-04T12:34:56.789Z */
            timestamp: string;
        };
        FavoriteDto: {
            product: components["schemas"]["FavoriteProductDto"] | null;
            /** Format: uuid */
            productId: string;
        };
        FavoriteProductDto: {
            imageUrl: string | null;
            name: string;
            slug: string;
            storeName: string;
            storeSlug: string;
        };
        FavoritesDto: {
            items: components["schemas"]["FavoriteDto"][];
            /** @example 20 */
            limit: number;
        };
        IdTokenDto: {
            accessToken?: string;
            expiresAt?: number;
            nonce?: string;
            refreshToken?: string;
            scopes?: string[];
            token: string;
            user?: components["schemas"]["ProviderUserDto"];
        };
        IndicatorStatusDto: {
            /** @example Connection failed */
            message?: string;
            /**
             * @example up
             * @enum {string}
             */
            status: "up" | "down";
        };
        InviteStoreMemberDto: {
            /** @example staff@example.com */
            email: string;
            /** @enum {string} */
            role: "manager" | "support";
        };
        LinkSocialDto: {
            additionalData?: {
                [key: string]: unknown;
            };
            callbackURL?: string;
            disableRedirect?: boolean;
            errorCallbackURL?: string;
            idToken?: components["schemas"]["IdTokenDto"];
            /** @enum {string} */
            provider: "google" | "github";
            requestSignUp?: boolean;
            scopes?: string[];
        };
        LiveHealthResultDto: {
            /**
             * @example {
             *       "memory_heap": {
             *         "status": "up"
             *       },
             *       "memory_rss": {
             *         "status": "up"
             *       }
             *     }
             */
            details: Record<string, never>;
            /** @example {} */
            error: Record<string, never>;
            /**
             * @example {
             *       "memory_heap": {
             *         "status": "up"
             *       },
             *       "memory_rss": {
             *         "status": "up"
             *       }
             *     }
             */
            info: Record<string, never>;
            /**
             * @example ok
             * @enum {string}
             */
            status: "ok" | "error" | "shutting_down";
        };
        MarketplaceCategoriesDto: {
            items: components["schemas"]["MarketplaceCategoryDto"][];
        };
        MarketplaceCategoryDto: {
            name: string;
            slug: string;
        };
        MarketplaceProductSearchResponseDto: {
            filters: components["schemas"]["MarketplaceSearchFiltersDto"];
            items: components["schemas"]["PublicProductSearchItemDto"][];
            nextOffset: number | null;
            total: number;
        };
        MarketplaceSearchFiltersDto: {
            categories: components["schemas"]["SearchCategoryDto"][];
            /** @description Highest USD variant price in cents before filters */
            highestPrice: number | null;
            options: components["schemas"]["CatalogOptionDto"][];
        };
        MarketplaceStoreDto: {
            category: string | null;
            imageUrl: string | null;
            name: string;
            slug: string;
        };
        MarketplaceStoresDto: {
            items: components["schemas"]["MarketplaceStoreDto"][];
            nextOffset: number | null;
        };
        MyStoreResponseDto: {
            currency: string;
            /** @description Store staff role from the membership. */
            membershipRole: string;
            organizationId: string;
            slug: string;
            status: string;
            storeId: string;
            storeName: string;
        };
        MyStoresResponseDto: {
            items: components["schemas"]["MyStoreResponseDto"][];
        };
        NotificationArchiveDto: {
            /** @description true archives; false restores an undeleted item */
            archived: boolean;
        };
        NotificationCountDto: {
            count: number;
        };
        NotificationDisplayDto: {
            body: string;
            title: string;
        };
        NotificationMessageDto: {
            /** Format: date-time */
            archivedAt: string | null;
            display: components["schemas"]["NotificationDisplayDto"];
            /** Format: uuid */
            id: string;
            /** @description Current invitation state; null when unavailable or not an invitation */
            invitationStatus: string | null;
            /** Format: date-time */
            occurredAt: string;
            /** Format: date-time */
            readAt: string | null;
            resource: components["schemas"]["NotificationResourceDto"];
            /** Format: uuid */
            storeId: string | null;
            /** @enum {string} */
            type: "order.placed" | "order.shipped" | "order.delivered" | "order.cancelled" | "order.refunded" | "invitation.created" | "invitation.reminder" | "invitation.accepted" | "invitation.rejected" | "invitation.expired" | "invitation.cancelled" | "order.intervention_required" | "notification.delivery_failed" | "user.registered" | "store.created" | "subscription.activated";
        };
        NotificationMutationDto: {
            /** Format: uuid */
            id: string;
        };
        NotificationPageDto: {
            items: components["schemas"]["NotificationMessageDto"][];
            nextCursor: string | null;
        };
        NotificationPreferenceItemDto: {
            /** @enum {string} */
            audience: "user" | "customer" | "staff" | "storeOwner" | "invitee" | "inviter" | "admin";
            /** @description null removes the override and restores inheritance */
            emailEnabled: boolean | null;
            /** @enum {string} */
            eventType: "order.placed" | "order.shipped" | "order.delivered" | "order.cancelled" | "order.refunded" | "invitation.created" | "invitation.reminder" | "invitation.accepted" | "invitation.rejected" | "invitation.expired" | "invitation.cancelled" | "order.intervention_required" | "notification.delivery_failed" | "user.registered" | "store.created" | "subscription.activated";
        };
        NotificationPreferenceResultDto: {
            audience: string;
            defaultEmailEnabled: boolean;
            emailEnabled: boolean;
            /** @enum {string} */
            eventType: "order.placed" | "order.shipped" | "order.delivered" | "order.cancelled" | "order.refunded" | "invitation.created" | "invitation.reminder" | "invitation.accepted" | "invitation.rejected" | "invitation.expired" | "invitation.cancelled" | "order.intervention_required" | "notification.delivery_failed" | "user.registered" | "store.created" | "subscription.activated";
            globalOverride: boolean | null;
            mandatory: boolean;
            storeOverride: boolean | null;
            storeScoped: boolean;
        };
        NotificationPreferencesDto: {
            /** Format: uuid */
            storeId?: string;
            updates: components["schemas"]["NotificationPreferenceItemDto"][];
        };
        NotificationPreferencesResultDto: {
            items: components["schemas"]["NotificationPreferenceResultDto"][];
        };
        NotificationPreferencesUpdatedDto: {
            updated: number;
        };
        NotificationResourceDto: {
            id: string;
            /** @enum {string} */
            kind: "order" | "invitation" | "store" | "subscription" | "account" | "operations";
        };
        NotificationScopeDto: {
            /** Format: uuid */
            storeId?: string;
        };
        Object: Record<string, never>;
        OrderCursorPageDto: {
            items: components["schemas"]["OrderSummaryDto"][];
            pageInfo: {
                hasNextPage?: boolean;
                nextCursor?: string | null;
            };
        };
        OrderResponseDto: {
            accountContact: components["schemas"]["CheckoutContactDto"];
            allowedActions: string[];
            cancellationReason?: Record<string, never> | null;
            /** Format: date-time */
            cancelledAt?: Record<string, never> | null;
            carrier?: Record<string, never> | null;
            couponCode: string | null;
            /** Format: date-time */
            createdAt: string;
            /** @enum {string} */
            currency: "usd";
            /** Format: date-time */
            deliveredAt?: Record<string, never> | null;
            discountAmount: number;
            /** Format: uuid */
            id: string;
            items: components["schemas"]["CheckoutItemDto"][];
            /** @enum {string} */
            paymentMethod: "cash_on_delivery" | "online";
            paymentReviewRequired: boolean;
            /** @enum {string} */
            paymentStatus: "unpaid" | "paid" | "refund_pending" | "refunded" | "refund_failed";
            /** Format: date-time */
            preparedAt?: Record<string, never> | null;
            refundedAmount: number;
            /** Format: date-time */
            returnedAt?: Record<string, never> | null;
            /** Format: date-time */
            shippedAt?: Record<string, never> | null;
            shippingAddress: components["schemas"]["CheckoutAddressDto"];
            shippingFee: number;
            shippingPolicy: string | null;
            /** @enum {string} */
            status: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";
            storeId: string;
            subtotal: number;
            timeline: components["schemas"]["OrderTimelineEventDto"][];
            total: number;
            trackingNumber?: Record<string, never> | null;
            /** Format: date-time */
            updatedAt: string;
            version: number;
        };
        OrderSummaryDto: {
            /** Format: date-time */
            createdAt: string;
            currency: string;
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            paymentMethod: "cash_on_delivery" | "online";
            paymentStatus: string;
            /** @enum {string} */
            status: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";
            /** Format: uuid */
            storeId: string;
            total: number;
            /** Format: date-time */
            updatedAt: string;
        };
        OrderTimelineEventDto: {
            actorAuthority?: Record<string, never> | null;
            actorUserId?: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";
            /** @enum {string|null} */
            nextStatus?: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned" | null;
            /** @enum {string|null} */
            previousStatus?: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned" | null;
            reason?: Record<string, never> | null;
            version: number;
        };
        OrderVersionDto: {
            version: number;
        };
        OwnerProductVariantResponseDto: {
            archivedAt: Record<string, never> | null;
            /** @description On-hand quantity less reserved quantity; null when untracked */
            available: Record<string, never> | null;
            barcode: string;
            /** @description Minor currency units */
            compareAtPrice: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            /** @example usd */
            currency: string;
            /** Format: uuid */
            id: string;
            inStock: boolean;
            /** @enum {string} */
            inventoryPolicy: "tracked" | "untracked";
            onHand: Record<string, never> | null;
            optionValues: components["schemas"]["ProductVariantOptionValueResponseDto"][];
            /** @description Minor currency units */
            price: number;
            reserved: Record<string, never> | null;
            sku: string;
            /** @enum {string} */
            status: "active" | "archived";
            title: string;
            /** Format: date-time */
            updatedAt: string;
            version: number;
            weightGrams: Record<string, never> | null;
        };
        PhoneSignInDto: {
            /** @example a-secure-password */
            password: string;
            /** @example +201234567890 */
            phoneNumber: string;
            /**
             * @description Keep the session beyond the browser session.
             * @default true
             */
            rememberMe: boolean;
        };
        PlatformAuditEventDto: {
            /** @enum {string} */
            action: "platform_user.created" | "platform_user.updated" | "platform_user.role_changed" | "platform_user.banned" | "platform_user.unbanned" | "platform_user.session_revoked" | "platform_user.sessions_revoked" | "platform_user.deactivated" | "platform_user.reactivated" | "platform_user.password_reset_requested" | "platform_user.impersonated" | "platform_user.impersonation_stopped" | "store.closed" | "store.suspended" | "store.reactivated";
            /** @enum {string} */
            actorAuthority: "platform_super_admin" | "store_owner";
            actorId: string | null;
            actorName: string | null;
            /** Format: date-time */
            createdAt: string;
            id: string;
            newRole: string | null;
            /** @enum {string|null} */
            newStatus: "active" | "owner_closed" | "platform_suspended" | null;
            /** @enum {string} */
            outcome: "pending" | "completed" | "unconfirmed";
            previousRole: string | null;
            /** @enum {string|null} */
            previousStatus: "active" | "owner_closed" | "platform_suspended" | null;
            reason: string;
            targetId: string | null;
            targetName: string | null;
            /** @enum {string} */
            targetType: "store" | "user";
        };
        PlatformAuditPageDto: {
            items: components["schemas"]["PlatformAuditEventDto"][];
            nextCursor: string | null;
        };
        PlatformUserReasonDto: {
            /** @description Reason for this administrative action */
            reason: string;
        };
        ProductCategorySummaryResponseDto: {
            /** Format: uuid */
            id: string;
            name: string;
            slug: string;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
        };
        ProductCommentDto: {
            content: string;
            /** Format: date-time */
            createdAt: string;
            id: string;
            productId: string;
            /** Format: date-time */
            updatedAt: string;
            userId: string;
        };
        ProductCommentListDto: {
            items: components["schemas"]["ProductCommentDto"][];
            pageInfo: {
                hasNextPage?: boolean;
                nextCursor?: string | null;
            };
        };
        ProductContentResponseDto: {
            archivedAt: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            name: string;
            publishedAt: Record<string, never> | null;
            slug: string;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
            /** Format: uuid */
            storeId: string;
            /** Format: date-time */
            updatedAt: string;
            version: number;
        };
        ProductImageResponseDto: {
            altText: Record<string, never> | null;
            byteSize: number;
            height: number;
            /** Format: uuid */
            id: string;
            imageKey: string;
            mimeType: string;
            position: number;
            publicUrl: Record<string, never> | null;
            width: number;
        };
        ProductListItemResponseDto: {
            catalogCategoryId: string | null;
            categories: components["schemas"]["ProductCategorySummaryResponseDto"][];
            /** Format: date-time */
            createdAt: string;
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            name: string;
            slug: string;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
            /** Format: date-time */
            updatedAt: string;
            version: number;
        };
        ProductListResponseDto: {
            items: components["schemas"]["ProductListItemResponseDto"][];
            pageInfo: {
                hasNextPage?: boolean;
                nextCursor?: string | null;
            } & {
                [key: string]: unknown;
            };
        };
        ProductOptionResponseDto: {
            catalogOptionId: string | null;
            /** Format: uuid */
            id: string;
            name: string;
            position: number;
            values: components["schemas"]["ProductOptionValueResponseDto"][];
        };
        ProductOptionValueResponseDto: {
            catalogValueId: string | null;
            /** Format: uuid */
            id: string;
            position: number;
            value: string;
        };
        ProductResponseDto: {
            ageGroupValueId: string | null;
            archivedAt: Record<string, never> | null;
            catalogCategoryId: string | null;
            categories: components["schemas"]["ProductCategorySummaryResponseDto"][];
            /** Format: date-time */
            createdAt: string;
            description: Record<string, never> | null;
            genderValueId: string | null;
            /** Format: uuid */
            id: string;
            images: components["schemas"]["ProductImageResponseDto"][];
            name: string;
            options: components["schemas"]["ProductOptionResponseDto"][];
            publishedAt: Record<string, never> | null;
            slug: string;
            /** @enum {string} */
            status: "draft" | "published" | "archived";
            store: components["schemas"]["ProductStoreResponseDto"] | null;
            /** Format: uuid */
            storeId: string;
            /** Format: date-time */
            updatedAt: string;
            variants: components["schemas"]["ProductVariantResponseDto"][];
            version: number;
        };
        ProductStoreResponseDto: {
            /** @example usd */
            defaultCurrency: string;
        };
        ProductVariantBarcodeResponseDto: {
            /** @example SKU-01981B2C3D4E5F6789ABCDEF01234567 */
            barcode: string;
        };
        ProductVariantOptionValueResponseDto: {
            /** Format: uuid */
            optionId: string;
            optionValue: components["schemas"]["ProductOptionValueResponseDto"] | null;
            /** Format: uuid */
            optionValueId: string;
        };
        ProductVariantResponseDto: {
            barcode: string;
            /** @description Minor currency units */
            compareAtPrice: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            inventoryPolicy: "tracked" | "untracked";
            onHand: Record<string, never> | null;
            optionValues: components["schemas"]["ProductVariantOptionValueResponseDto"][];
            /** @description Minor currency units */
            price: number;
            reserved: Record<string, never> | null;
            sku: string;
            /** @enum {string} */
            status: "active" | "archived";
            title: string;
            version: number;
            weightGrams: Record<string, never> | null;
        };
        ProviderNameDto: {
            firstName?: string;
            lastName?: string;
        };
        ProviderTokenDto: {
            accountId?: string;
            providerId: string;
        };
        ProviderUserDto: {
            email?: string;
            name?: components["schemas"]["ProviderNameDto"];
        };
        PublicCategoryListResponseDto: {
            items: components["schemas"]["PublicCategoryResponseDto"][];
        };
        PublicCategoryResponseDto: {
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            name: string;
            position: number;
            productCount: number;
            slug: string;
        };
        PublicProductCategorySummaryResponseDto: {
            /** Format: uuid */
            id: string;
            name: string;
            slug: string;
        };
        PublicProductImageResponseDto: {
            altText: string | null;
            /** Format: uuid */
            id: string;
            publicUrl: string | null;
        };
        PublicProductListItemResponseDto: {
            categories: components["schemas"]["PublicProductCategorySummaryResponseDto"][];
            /** @description Compare-at price for the active Variant that supplies price, in minor currency units */
            compareAtPrice: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            /** @example usd */
            currency: string;
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            /** @description The first gallery image, ordered by its gallery position. */
            image: components["schemas"]["PublicProductImageResponseDto"] | null;
            name: string;
            /** @description Lowest active Variant price, in minor currency units */
            price: number;
            slug: string;
            /** Format: date-time */
            updatedAt: string;
        };
        PublicProductListResponseDto: {
            items: components["schemas"]["PublicProductListItemResponseDto"][];
            pageInfo: {
                hasNextPage?: boolean;
                nextCursor?: string | null;
            } & {
                [key: string]: unknown;
            };
        };
        PublicProductOptionResponseDto: {
            /** Format: uuid */
            id: string;
            name: string;
            values: components["schemas"]["PublicProductOptionValueResponseDto"][];
        };
        PublicProductOptionValueResponseDto: {
            /** Format: uuid */
            id: string;
            value: string;
        };
        PublicProductResponseDto: {
            categories: components["schemas"]["PublicProductCategorySummaryResponseDto"][];
            /** @example usd */
            currency: string;
            description: string | null;
            /** Format: uuid */
            id: string;
            images: components["schemas"]["PublicProductImageResponseDto"][];
            name: string;
            options: components["schemas"]["PublicProductOptionResponseDto"][];
            slug: string;
            /** Format: uuid */
            storeId: string;
            variants: components["schemas"]["PublicProductVariantResponseDto"][];
        };
        PublicProductSearchItemDto: {
            categories: components["schemas"]["PublicProductCategorySummaryResponseDto"][];
            /** @description Compare-at price for the active Variant that supplies price, in minor currency units */
            compareAtPrice: Record<string, never> | null;
            /** Format: date-time */
            createdAt: string;
            /** @example usd */
            currency: string;
            description: Record<string, never> | null;
            /** Format: uuid */
            id: string;
            /** @description The first gallery image, ordered by its gallery position. */
            image: components["schemas"]["PublicProductImageResponseDto"] | null;
            name: string;
            /** @description Lowest active Variant price, in minor currency units */
            price: number;
            slug: string;
            storeName: string;
            storeSlug: string;
            /** Format: date-time */
            updatedAt: string;
        };
        PublicProductSearchResponseDto: {
            items: components["schemas"]["PublicProductSearchItemDto"][];
            nextOffset: number | null;
        };
        PublicProductVariantAssignmentResponseDto: {
            /** Format: uuid */
            optionId: string;
            /** Format: uuid */
            optionValueId: string;
        };
        PublicProductVariantResponseDto: {
            /** @description Whether this Variant can currently be purchased. Untracked Variants are always available. */
            available: boolean;
            /** @description Minor currency units */
            compareAtPrice: number | null;
            /** Format: uuid */
            id: string;
            /** @description Purchasable quantity when tracked stock is between 1 and 5 units. Otherwise null. */
            lowStockQuantity: number | null;
            optionValues: components["schemas"]["PublicProductVariantAssignmentResponseDto"][];
            /** @description Minor currency units */
            price: number;
            title: string;
            weightGrams: Record<string, never> | null;
        };
        PutCartItemDto: {
            /** @example 2 */
            quantity: number;
            /**
             * @description Current Cart revision. An empty synthetic Cart has version 0.
             * @example 0
             */
            version: number;
        };
        QuoteResponseDto: {
            accountContact: components["schemas"]["CheckoutContactDto"];
            cartVersion: number;
            couponCode: string | null;
            currency: string;
            discountAmount: number;
            /** Format: date-time */
            expiresAt: string;
            /** Format: uuid */
            id: string;
            items: components["schemas"]["CheckoutItemDto"][];
            paymentMethod: string;
            shippingAddress: components["schemas"]["CheckoutAddressDto"];
            shippingFee: number;
            shippingPolicy: string | null;
            subtotal: number;
            total: number;
        };
        ReactivateStoreDto: {
            /**
             * @description The reason for reactivating the Store
             * @example The Store addressed the issue and is approved to reopen.
             */
            reason: string;
        };
        ReadyHealthResultDto: {
            /**
             * @example {
             *       "postgres": {
             *         "status": "up"
             *       },
             *       "redis": {
             *         "status": "up"
             *       },
             *       "bullmq": {
             *         "status": "up"
             *       }
             *     }
             */
            details: Record<string, never>;
            /**
             * @description Optional endpoint cache health and fixed-label process metrics; does not affect required readiness.
             * @example {
             *       "required": false,
             *       "status": "disabled",
             *       "circuit": "closed",
             *       "fallback": {
             *         "active": 0,
             *         "peak": 0,
             *         "limit": 16,
             *         "queued": 0
             *       },
             *       "counters": {},
             *       "observations": {},
             *       "redis": {
             *         "values": {},
             *         "sampledAt": null
             *       }
             *     }
             */
            endpointCache: Record<string, never>;
            /** @example {} */
            error: Record<string, never>;
            /**
             * @example {
             *       "postgres": {
             *         "status": "up"
             *       },
             *       "redis": {
             *         "status": "up"
             *       },
             *       "bullmq": {
             *         "status": "up"
             *       }
             *     }
             */
            info: Record<string, never>;
            /**
             * @description Optional search engine health; does not affect required readiness.
             * @example {
             *       "status": "up"
             *     }
             */
            meilisearch: components["schemas"]["IndicatorStatusDto"];
            /**
             * @example ok
             * @enum {string}
             */
            status: "ok" | "error" | "shutting_down";
        };
        RecordStorefrontViewDto: {
            /** Format: uuid */
            productId?: string;
        };
        ReorderProductImagesDto: {
            imageIds: string[];
        };
        ReorderProductOptionValuesDto: {
            valueIds: string[];
        };
        ReplaceVariantOptionValuesDto: {
            /** @description Exactly one current value ID for each Product option. */
            optionValueIds: string[];
        };
        RequestPasswordResetDto: {
            email: string;
            redirectTo?: string;
        };
        RequestPhoneChangeDto: {
            /**
             * @description New phone number in E.164 format
             * @example +201234567890
             */
            phoneNumber: string;
        };
        RequestPhonePasswordResetDto: {
            /** @example +201234567890 */
            phoneNumber: string;
        };
        RequestReactivationDto: {
            /**
             * @description The email address of the user requesting reactivation
             * @example user@example.com
             */
            email: string;
        };
        ResetPasswordDto: {
            /** Format: password */
            newPassword: string;
            token: string;
        };
        ResetPhonePasswordDto: {
            /** @example a-new-secure-password */
            newPassword: string;
            /** @example 123456 */
            otp: string;
            /** @example +201234567890 */
            phoneNumber: string;
        };
        ReturnToStoreOrderDto: {
            /** @enum {boolean} */
            itemsReceived: true;
            reason: string;
            version: number;
        };
        RevokeSessionDto: {
            token: string;
        };
        SearchCategoryDto: {
            /** @description Number of distinct matching products */
            count: number;
            id: string;
            name: string;
            parentId: string | null;
            slug: string;
        };
        SelectCatalogCategoryDto: {
            ageGroupValueId?: string | null;
            expectedVersion: number;
            genderValueId?: string | null;
            id: string;
        };
        SendVerificationEmailDto: {
            callbackURL?: string;
            email: string;
        };
        SetActiveStoreOrganizationDto: {
            /** @description Organization ID to activate; null clears the active organization. */
            organizationId?: string | null;
            /** @description Organization slug to activate instead of an ID. */
            organizationSlug?: string;
        };
        SetPlatformUserRoleDto: {
            /** @description Why this role is being assigned */
            reason: string;
            /** @enum {string} */
            role: "platformSuperAdmin" | "user";
        };
        SharedCatalogDto: {
            categories: components["schemas"]["CatalogCategoryDto"][];
            options: components["schemas"]["SharedCatalogOptionDto"][];
        };
        SharedCatalogOptionDto: {
            id: string;
            name: string;
            /** @enum {string} */
            productField?: "genderValueId" | "ageGroupValueId";
            values: components["schemas"]["CatalogValueDto"][];
        };
        ShipOrderDto: {
            carrier?: string;
            trackingNumber?: string;
            version: number;
        };
        SignInDto: {
            callbackURL?: string;
            email: string;
            /** Format: password */
            password: string;
            rememberMe?: boolean;
        };
        SignUpDto: {
            callbackURL?: string;
            email: string;
            image?: string;
            name: string;
            /** Format: password */
            password: string;
            rememberMe?: boolean;
        };
        SocialSignInDto: {
            additionalData?: {
                [key: string]: unknown;
            };
            callbackURL?: string;
            disableRedirect?: boolean;
            errorCallbackURL?: string;
            idToken?: components["schemas"]["IdTokenDto"];
            loginHint?: string;
            newUserCallbackURL?: string;
            /** @enum {string} */
            provider: "google" | "github";
            requestSignUp?: boolean;
            scopes?: string[];
        };
        StaffCancelOrderDto: {
            reason: string;
            version: number;
        };
        StartCheckoutDto: {
            /** Format: uuid */
            quoteId: string;
        };
        StartCheckoutResponseDto: {
            allowedActions: string[];
            /** Format: uuid */
            attemptId: string;
            /** Format: date-time */
            createdAt: string;
            currency: string;
            /** Format: date-time */
            expiresAt: string | null;
            order: components["schemas"]["OrderResponseDto"] | null;
            /** Format: uuid */
            orderId: string | null;
            paymentMethod: string;
            paymentReviewRequired: boolean;
            paymentUrl: string | null;
            status: string;
            /** Format: uuid */
            storeId: string;
            storeName: string;
            total: number;
        };
        StoreAccessResponseDto: {
            currency: string;
            /** @description Store staff role from the membership. */
            membershipRole: string;
            organizationId: string;
            status: string;
            storeId: string;
            storeName: string;
        };
        StoreCheckoutOptionsResponseDto: {
            /** @example true */
            checkoutAvailable: boolean;
            /** @example usd */
            currency: string;
            /**
             * @example [
             *       "EG"
             *     ]
             */
            deliveryCountries: string[];
            /**
             * @example [
             *       "cash_on_delivery"
             *     ]
             */
            paymentMethods: ("cash_on_delivery" | "online")[];
            /** @example 5000 */
            shippingFee: number;
            /** @example null */
            shippingPolicy: string | null;
        };
        StoreCheckoutSettingsResponseDto: {
            /** @example true */
            cashOnDeliveryEnabled: boolean;
            /** @example usd */
            currency: string;
            /**
             * @example [
             *       "EG"
             *     ]
             */
            deliveryCountries: string[];
            /** @example false */
            onlineEnabled: boolean;
            /**
             * @description Cached connected-account readiness; no provider refresh occurs.
             * @example false
             */
            onlineReady: boolean;
            /** @example 5000 */
            shippingFee: number;
            /** @example null */
            shippingPolicy: string | null;
            /** @example 1 */
            version: number;
        };
        StoreCouponDto: {
            code: string;
            /** Format: date-time */
            deactivatedAt: string | null;
            /** @enum {string} */
            discountType: "percentage" | "fixed";
            discountValue: number;
            /** Format: date-time */
            expiresAt: string | null;
            /** Format: uuid */
            id: string;
            minimumSubtotal: number;
            reservedCount: number;
            usageLimit: number | null;
            usedCount: number;
        };
        StoreCouponListDto: {
            items: components["schemas"]["StoreCouponDto"][];
            nextAfter: string | null;
        };
        StorefrontCatalogCategoriesDto: {
            items: components["schemas"]["StorefrontCatalogCategoryDto"][];
        };
        StorefrontCatalogCategoryDto: {
            id: string;
            name: string;
            parentId: string | null;
            slug: string;
        };
        StorefrontResponseDto: {
            checkout: components["schemas"]["StoreCheckoutOptionsResponseDto"];
            /** @example null */
            description: string | null;
            /** @example null */
            logo: string | null;
            /** @example Smart */
            name: string;
        };
        StorePaymentConnectionResponseDto: {
            /** @example true */
            cardPaymentsActive: boolean;
            /** @example true */
            chargesEnabled: boolean;
            /**
             * Format: date-time
             * @example null
             */
            checkedAt: string | null;
            /** @example true */
            connected: boolean;
            /** @example null */
            disabledReason: string | null;
            /** @example true */
            payoutsEnabled: boolean;
            /** @example false */
            ready: boolean;
            /** @example [] */
            requirementsDue: string[];
            /**
             * @example ready
             * @enum {string}
             */
            status: "not_connected" | "creating" | "onboarding_required" | "ready" | "restricted" | "deauthorized" | "review_required";
        };
        StorePaymentOnboardingRequestDto: Record<string, never>;
        StorePaymentOnboardingResponseDto: {
            /**
             * Format: date-time
             * @example 2026-09-15T12:05:00.000Z
             */
            expiresAt: string;
            /**
             * Format: uri
             * @example https://connect.stripe.com/setup/s/example
             */
            onboardingUrl: string;
        };
        SuccessResponseDto: {
            /** @example f47ac10b-58cc-4372-a567-0e02b2c3d479 */
            correlationId: string;
            /** @example Operation completed successfully */
            message: string;
            /** @example /api/v1/account/deactivate */
            path: string;
            /** @example 200 */
            statusCode: number;
            /** @example 2026-08-04T12:34:56.789Z */
            timestamp: string;
        };
        SuspendStoreDto: {
            /**
             * @description The reason for suspending the Store
             * @example The Store violated the platform terms of service.
             */
            reason: string;
        };
        UnlinkAccountDto: {
            accountId?: string;
            providerId: string;
        };
        UpdateAddressDto: {
            /** @example 12 Tahrir Square */
            addressLine1?: string;
            /** @example Flat 8 */
            addressLine2?: string | null;
            /** @example Cairo */
            city?: string;
            /** @example EG */
            countryCode?: string;
            /** @example Home */
            label?: string;
            /** @example 11511 */
            postalCode?: string | null;
            /** @example Ahmed Ali */
            recipientName?: string;
            /**
             * @description Delivery contact phone number. It is separate from account-phone verification.
             * @example +201234567890
             */
            recipientPhone?: string;
            /** @example Cairo */
            region?: string | null;
        };
        UpdatePlanDto: {
            /**
             * @description Plan description. Send null to clear it.
             * @example For growing businesses
             */
            description?: string | null;
            /** @description Replacement feature flags for the plan */
            features?: {
                [key: string]: boolean;
            };
            /** @description Replacement usage limits for the plan */
            limits?: {
                [key: string]: number;
            };
            /**
             * @description Display name of the plan
             * @example Professional
             */
            name?: string;
        };
        UpdatePlatformUserDto: {
            /** @example user@example.com */
            email?: string;
            /** @example Jane Doe */
            name?: string;
            /** @description Why this profile is being changed */
            reason: string;
        };
        UpdateProductDto: {
            /** @description Send null to clear the description */
            description?: Record<string, never> | null;
            /** @example Classic T-shirt */
            name?: string;
        };
        UpdateProductImageDto: {
            /** @description Accessible description. Send null or an empty string to clear it. */
            altText: string | null;
        };
        UpdateProductInventoryDto: {
            expectedVersion: number;
            /** @enum {string} */
            inventoryPolicy?: "tracked" | "untracked";
            /** @description Required when switching to tracked inventory. Omit when switching to untracked inventory. */
            onHand?: number;
        };
        UpdateProductOptionDto: {
            id: string;
        };
        UpdateProductOptionValueDto: {
            id: string;
        };
        UpdateProductStatusDto: {
            /**
             * @example published
             * @enum {string}
             */
            status: "draft" | "published";
        };
        UpdateProductVariantDto: {
            compareAtPrice?: Record<string, never> | null;
            expectedVersion?: number;
            price?: number;
            weightGrams?: Record<string, never> | null;
        };
        UpdateProfileDto: {
            /**
             * @description The updated name for the user
             * @example Ahmed Ali
             */
            name: string;
        };
        UpdateStoreCheckoutSettingsDto: {
            /** @example true */
            cashOnDeliveryEnabled: boolean;
            /**
             * @description Supported ISO 3166-1 alpha-2 delivery countries.
             * @example [
             *       "EG",
             *       "US"
             *     ]
             */
            deliveryCountries: string[];
            /**
             * @description Desired online-payment configuration. It may be enabled before Stripe readiness is complete.
             * @example false
             */
            onlineEnabled: boolean;
            /**
             * @description Flat USD shipping fee in cents.
             * @example 5000
             */
            shippingFee: number;
            /**
             * @description Optional shipping-policy text. Blank text is stored as null.
             * @example Delivery takes 2–5 business days.
             */
            shippingPolicy: string | null;
            /**
             * @description Current settings version. Use 0 for an unconfigured Store.
             * @example 0
             */
            version: number;
        };
        UpdateStoreDto: {
            /** @description Use Jev to check product comments before publishing */
            aiCommentModerationEnabled?: boolean;
            /**
             * @description A brief description of the store (optional)
             * @example This is my awesome store
             */
            description?: string;
            /**
             * @description The name of the store (optional)
             * @example My Store
             */
            name?: string;
        };
        UpdateStoreMemberRoleDto: {
            /** @enum {string} */
            role: "owner" | "manager" | "support";
        };
        VerifyPasswordDto: {
            /** Format: password */
            password: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    AccountController_accountInfo_v1: {
        parameters: {
            query?: {
                accountId?: string;
                providerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_getCapabilities_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Authentication capabilities retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AuthCapabilitiesDto"];
                    };
                };
            };
        };
    };
    EmailController_changeEmail_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeEmailDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PasswordController_changePassword_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePasswordDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_error_v1: {
        parameters: {
            query?: {
                error?: string;
                error_description?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PasswordController_forgetPassword_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestPasswordResetDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_getAccessToken_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProviderTokenDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SessionController_getSession_v1: {
        parameters: {
            query?: {
                disableCookieCache?: boolean;
                disableRefresh?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_linkSocialAccount_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LinkSocialDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_listUserAccounts_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SessionController_listSessions_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_ok_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_refreshToken_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProviderTokenDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PasswordController_requestPasswordReset_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestPasswordResetDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PasswordController_resetPassword_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetPasswordDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SessionController_revokeOtherSessions_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SessionController_revokeSession_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevokeSessionDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EmailController_sendVerificationEmail_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendVerificationEmailDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_signInEmail_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignInDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_signInSocial_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SocialSignInDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_signOut_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthenticationController_signUpEmail_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignUpDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_unlinkAccount_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UnlinkAccountDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SessionController_updateSession_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EmailController_verifyEmail_v1: {
        parameters: {
            query: {
                callbackURL?: string;
                token: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PasswordController_verifyPassword_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyPasswordDto"];
            };
        };
        responses: {
            /** @description Better Auth response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SharedCatalogController_read_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Shared categories and options */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["SharedCatalogDto"];
                    };
                };
            };
        };
    };
    CategoriesController_list_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Categories retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CategoryListResponseDto"];
                    };
                };
            };
        };
    };
    CategoriesController_get_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                categoryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Category retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CategoryResponseDto"];
                    };
                };
            };
        };
    };
    HealthController_live_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /**
             * @description The Health Check is successful
             *
             *     The process is alive and within memory limits.
             */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiveHealthResultDto"];
                };
            };
            /**
             * @description The Health Check is not successful
             *
             *     The process exceeded a memory threshold (heap or RSS).
             */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       },
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        details?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        };
                        /**
                         * @example {
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        error?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       }
                         *     }
                         */
                        info?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /** @example error */
                        status?: string;
                    };
                };
            };
        };
    };
    HealthController_ready_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /**
             * @description The Health Check is successful
             *
             *     All dependencies (Postgres, Redis, BullMQ) are reachable.
             */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReadyHealthResultDto"];
                };
            };
            /**
             * @description The Health Check is not successful
             *
             *     One or more dependencies (Postgres, Redis, or BullMQ) are unreachable.
             */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       },
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        details?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        };
                        /**
                         * @example {
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        error?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       }
                         *     }
                         */
                        info?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /** @example error */
                        status?: string;
                    };
                };
            };
        };
    };
    MarketplaceController_categories_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published categories with products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["MarketplaceCategoriesDto"];
                    };
                };
            };
        };
    };
    MarketplaceController_browseProducts_v1: {
        parameters: {
            query?: {
                category?: string;
                limit?: number;
                offset?: number;
                /** @description Comma-separated catalog value IDs. Every value must match the same active variant. */
                values?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicProductSearchResponseDto"];
                    };
                };
            };
        };
    };
    PublicProductSearchController_marketplace_v1: {
        parameters: {
            query: {
                category?: string;
                inStock?: "true";
                limit?: number;
                /** @description Maximum price in cents */
                maxPrice?: number;
                /** @description Minimum price in cents */
                minPrice?: number;
                offset?: number;
                /** @description Omit or leave empty to browse all products */
                q?: string;
                sort?: "relevance" | "price-asc" | "price-desc";
                /** @description Comma-separated shared catalog value IDs. Values within an option are alternatives. */
                values?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Matching Products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["MarketplaceProductSearchResponseDto"];
                    };
                };
            };
            /** @description Invalid search query */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product search is temporarily unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    MarketplaceController_stores_v1: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
                sort?: "featured";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Active Stores */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["MarketplaceStoresDto"];
                    };
                };
            };
        };
    };
    NotificationsController_list_v1: {
        parameters: {
            query?: {
                archived?: "true" | "false";
                /** @description Opaque cursor bound to the current filters and User */
                cursor?: string;
                limit?: components["schemas"]["Object"];
                storeId?: string;
                type?: "order.placed" | "order.shipped" | "order.delivered" | "order.cancelled" | "order.refunded" | "invitation.created" | "invitation.reminder" | "invitation.accepted" | "invitation.rejected" | "invitation.expired" | "invitation.cancelled" | "order.intervention_required" | "notification.delivery_failed" | "user.registered" | "store.created" | "subscription.activated";
                /** @description Omit for both read and unread */
                unread?: "true" | "false";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visible notifications retained for 90 days from source occurrence. Email sent means provider acceptance, not inbox delivery. Recovery is limited to 180 days. Dead letters require separate audited operator intervention; no reset endpoint is provided. Sent and provider-ambiguous deliveries cannot be automatically replayed. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationPageDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_get_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visible notification */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationMessageDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_delete_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Notification deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationMutationDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_archive_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NotificationArchiveDto"];
            };
        };
        responses: {
            /** @description Archive state updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationMutationDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_read_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Notification marked read */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationMutationDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_getPreferences_v1: {
        parameters: {
            query?: {
                storeId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Effective preferences for the selected scope */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationPreferencesResultDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_updatePreferences_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NotificationPreferencesDto"];
            };
        };
        responses: {
            /** @description Batch committed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationPreferencesUpdatedDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationsController_readAll_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NotificationScopeDto"];
            };
        };
        responses: {
            /** @description Affected count */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationCountDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    NotificationStreamController_open_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_count_v1: {
        parameters: {
            query?: {
                storeId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Unread count */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["NotificationCountDto"];
                    };
                };
            };
            /** @description Invalid request or preference batch */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Notification or Store is inaccessible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicPlansController_listActivePlans_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Active plans retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicPlansController_getActivePlanByCode_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Lowercase plan code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Active plan retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Active plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformAnalysisController_report_v1: {
        parameters: {
            query?: {
                chartCurrency?: string;
                currency?: string;
                days?: 7 | 30 | 90;
                method?: "online" | "cash_on_delivery";
                page?: number;
                refresh?: "0" | "1";
                segment?: string;
                stockSort?: "available" | "reserved" | "product";
                table?: string;
                zone?: string;
            };
            header?: never;
            path: {
                report: "overview" | "stores-users" | "subscriptions";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Platform Analysis report */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AnalysisReportDto"];
                    };
                };
            };
        };
    };
    PlatformAnalysisController_subscription_v1: {
        parameters: {
            query?: {
                subscriptionId?: string;
            };
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store subscription details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AnalysisSubscriptionDetailDto"];
                    };
                };
            };
        };
    };
    PlatformAssistantController_executeCommand_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssistantCommandDto"];
            };
        };
        responses: {
            /** @description Platform AI Assistant command accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid assistant command */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformAuditController_list_v1: {
        parameters: {
            query?: {
                action?: "platform_user.created" | "platform_user.updated" | "platform_user.role_changed" | "platform_user.banned" | "platform_user.unbanned" | "platform_user.session_revoked" | "platform_user.sessions_revoked" | "platform_user.deactivated" | "platform_user.reactivated" | "platform_user.password_reset_requested" | "platform_user.impersonated" | "platform_user.impersonation_stopped" | "store.closed" | "store.suspended" | "store.reactivated";
                before?: string;
                from?: string;
                storeId?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Platform audit events */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PlatformAuditPageDto"];
                    };
                };
            };
        };
    };
    PlatformCatalogController_createCategory_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCatalogCategoryDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_deleteCategory_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_renameCategory_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogLabelDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_allowOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogIdDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_createOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogLabelDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_renameOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogLabelDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_createValue_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogLabelDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformCatalogController_renameValue_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogLabelDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PlatformImpersonationController_impersonateUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description Impersonation started successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformImpersonationController_stopImpersonating_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Impersonation stopped successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description No impersonation is active */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_listPlans_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plans retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_createPlan_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePlanDto"];
            };
        };
        responses: {
            /** @description Plan accepted for provisioning */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan code already exists */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_getPlan_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plan retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_updatePlan_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePlanDto"];
            };
        };
        responses: {
            /** @description Plan updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID or update data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_activatePlan_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plan activated successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan is not ready or has no active provisioned price */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_deactivatePlan_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plan deactivated successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan is not fully provisioned */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlanPricesController_addPlanPrice_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePlanPriceDto"];
            };
        };
        responses: {
            /** @description Plan price added successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID or price data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan is not ready or the price conflicts with an existing price */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlanPricesController_deactivatePlanPrice_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
                /** @description Plan price ID */
                priceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plan price deactivated successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan or price ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan or plan price not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan price is not provisioned */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformPlansController_retryPlanProvisioning_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Plan ID */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Plan provisioning retry accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid plan ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Plan is already ready or its provisioning state changed */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_listStores_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Stores retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_getStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_listMembers_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store members retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_getMembershipSummary_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store membership summary retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_reactivateStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReactivateStoreDto"];
            };
        };
        responses: {
            /** @description Store reactivated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid reactivation reason */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Invalid Store lifecycle transition */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformStoresController_suspendStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuspendStoreDto"];
            };
        };
        responses: {
            /** @description Store suspended successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid suspension reason */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Invalid Store lifecycle transition */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_listUsers_v1: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
                searchField?: "email" | "name";
                /** @description Search text for a user name or email */
                searchValue?: string;
                sortBy?: "createdAt" | "email" | "name";
                sortDirection?: "asc" | "desc";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Users retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_createUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePlatformUserDto"];
            };
        };
        responses: {
            /** @description User created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_getUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_updateUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePlatformUserDto"];
            };
        };
        responses: {
            /** @description User updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_banUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BanPlatformUserDto"];
            };
        };
        responses: {
            /** @description User banned successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_deactivateUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description User deactivated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_requestPasswordReset_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description Password reset requested successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_reactivateUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description User reactivated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_setRole_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetPlatformUserRoleDto"];
            };
        };
        responses: {
            /** @description User role updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_listUserSessions_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User sessions retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_revokeUserSessions_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description User sessions revoked successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_revokeUserSession_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sessionId: string;
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description User session revoked successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PlatformUsersController_unbanUser_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformUserReasonDto"];
            };
        };
        responses: {
            /** @description User unbanned successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Platform super-admin role required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_listProducts_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Products retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductListResponseDto"];
                    };
                };
            };
            /** @description Invalid list query */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found or you do not have a store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_createProduct_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductDto"];
            };
        };
        responses: {
            /** @description Product created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductContentResponseDto"];
                    };
                };
            };
            /** @description Invalid Product data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active, the subscription is inactive, or the Product limit has been reached */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found or you do not have a store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product slug already exists in this Store */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_getProduct_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductResponseDto"];
                    };
                };
            };
            /** @description Invalid Product ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_archiveProduct_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product archived successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductContentResponseDto"];
                    };
                };
            };
            /** @description Invalid Product ID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active and cannot be modified */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_updateProduct_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductDto"];
            };
        };
        responses: {
            /** @description Product updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductContentResponseDto"];
                    };
                };
            };
            /** @description Invalid Product ID or update data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active and cannot be modified */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product is archived */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_selectCatalogCategory_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelectCatalogCategoryDto"];
            };
        };
        responses: {
            /** @description Product category selected */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductResponseDto"];
                    };
                };
            };
            /** @description Product or Category not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product is archived or stale */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    CommentsController_create_v1: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CommentContentDto"];
            };
        };
        responses: {
            /** @description Comment created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductCommentDto"];
                    };
                };
            };
            /** @description Invalid comment or Idempotency-Key */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Comment failed moderation */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Existing comment or Idempotency-Key reused with different content */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Comment moderation unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    CommentsController_delete_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                commentId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CommentsController_update_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                commentId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CommentContentDto"];
            };
        };
        responses: {
            /** @description Comment updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductCommentDto"];
                    };
                };
            };
            /** @description Comment changed during moderation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_listImages_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product images retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    ProductImagesController_addImage_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    altText?: string | null;
                    /** Format: binary */
                    image: string;
                };
            };
        };
        responses: {
            /** @description Product image added successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Product gallery already has 10 images */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Invalid image content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 422 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_deleteImage_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                imageId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product is archived */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_updateImage_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                imageId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductImageDto"];
            };
        };
        responses: {
            /** @description Product is archived */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_addImages_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    images: string[];
                };
            };
        };
        responses: {
            /** @description Product images added successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Product gallery already has 10 images */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Invalid image content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 422 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_deleteImages_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkDeleteProductImagesDto"];
            };
        };
        responses: {
            /** @description Product or one or more product images were not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product is archived */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductImagesController_reorderImages_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderProductImagesDto"];
            };
        };
        responses: {
            /** @description Product is archived or the image order is invalid */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_getOptions_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product options retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_createOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductOptionDto"];
            };
        };
        responses: {
            /** @description Product is not draft or name conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_deleteOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Option is still assigned to a Variant */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_updateOption_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductOptionDto"];
            };
        };
        responses: {
            /** @description Product is not draft or name conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_createValue_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductOptionValueDto"];
            };
        };
        responses: {
            /** @description Product is not draft or value conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_deleteValue_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
                valueId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Option value is still assigned to a Variant */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_updateValue_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
                valueId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductOptionValueDto"];
            };
        };
        responses: {
            /** @description Product is not draft or value conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductOptionsController_reorderValues_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                optionId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderProductOptionValuesDto"];
            };
        };
        responses: {
            /** @description Product is not draft or order is invalid */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_updateProductStatus_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductStatusDto"];
            };
        };
        responses: {
            /** @description Product status updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductContentResponseDto"];
                    };
                };
            };
            /** @description Invalid Product ID or status */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active and cannot be modified */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product is archived, incomplete, or changed during publication */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductVariantsController_listVariants_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Variants retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
        };
    };
    ProductVariantsController_createVariant_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductVariantDto"];
            };
        };
        responses: {
            /** @description Variant created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
            /** @description Variant already exists or an identifier conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductVariantsController_getVariant_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Variant retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
        };
    };
    ProductVariantsController_archiveVariant_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ArchiveProductVariantDto"];
            };
        };
        responses: {
            /** @description Variant archived successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
            /** @description Invalid Variant ID or version */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active and cannot be modified */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Variant not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Variant version is stale or this would leave a published Product without a complete active Variant */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductVariantsController_updateVariant_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductVariantDto"];
            };
        };
        responses: {
            /** @description Variant updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
            /** @description Variant version is stale or an identifier conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductVariantsController_getBarcode_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Barcode retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductVariantBarcodeResponseDto"];
                    };
                };
            };
        };
    };
    ProductVariantsController_updateInventory_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductInventoryDto"];
            };
        };
        responses: {
            /** @description Variant inventory updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["OwnerProductVariantResponseDto"];
                    };
                };
            };
            /** @description Variant version is stale, archived, or reserved inventory exceeds on-hand inventory */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductVariantsController_replaceOptionValues_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceVariantOptionValuesDto"];
            };
        };
        responses: {
            /** @description Product is not draft or selection conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    ProductsController_createProductSetup_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductSetupDto"];
            };
        };
        responses: {
            /** @description Product setup created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductResponseDto"];
                    };
                };
            };
            /** @description Invalid Product setup data */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active, the subscription is inactive, or the Product limit has been reached */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product slug or option/Variant configuration conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreOwnerController_createStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateStoreDto"];
            };
        };
        responses: {
            /** @description Store created successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store already exists */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getStoreCart: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cart retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": null,
                         *       "storeId": "01994c30-1000-7000-8000-000000000011",
                         *       "storeName": "Linen Studio",
                         *       "version": 0,
                         *       "currency": "usd",
                         *       "items": [],
                         *       "subtotal": 0,
                         *       "activeCheckout": null,
                         *       "lastActivityAt": null
                         *     }
                         */
                        data?: components["schemas"]["CartDetailResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE: the authenticated account is inactive or currently banned */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND: Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED: request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    deleteStoreCart: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CartVersionDto"];
            };
        };
        responses: {
            /** @description Cart deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CartDetailResponseDto"];
                    };
                };
            };
            /** @description Invalid Cart version */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE: the authenticated account is inactive or currently banned */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND: Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STALE_VERSION: Cart changed concurrently */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED: request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    startCheckout: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartCheckoutDto"];
            };
        };
        responses: {
            /** @description Checkout started */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StartCheckoutResponseDto"];
                    };
                };
            };
            /** @description Online checkout creation is being recovered */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StartCheckoutResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description QUOTE_EXPIRED, QUOTE_CHANGED, CART_LOCKED, IDEMPOTENCY_CONFLICT, PAYMENT_METHOD_UNAVAILABLE, or INSUFFICIENT_STOCK */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description COUPON_UNAVAILABLE */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 422 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    putStoreCartItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PutCartItemDto"];
            };
        };
        responses: {
            /** @description Cart item saved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CartDetailResponseDto"];
                    };
                };
            };
            /** @description Invalid quantity or Cart version */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE: the authenticated account is inactive or currently banned */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND: Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description CART_LIMIT_REACHED, CART_ITEM_LIMIT_REACHED, STALE_VERSION, PRODUCT_UNAVAILABLE, or INSUFFICIENT_STOCK */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED: request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    deleteStoreCartItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CartVersionDto"];
            };
        };
        responses: {
            /** @description Cart item removed successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CartDetailResponseDto"];
                    };
                };
            };
            /** @description Invalid Cart version */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE: the authenticated account is inactive or currently banned */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND: Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STALE_VERSION: Cart changed concurrently */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED: request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    createCheckoutQuote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCheckoutQuoteDto"];
            };
        };
        responses: {
            /** @description Checkout quote created */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["QuoteResponseDto"];
                    };
                };
            };
            /** @description CART_EMPTY, STALE_VERSION, DELIVERY_UNSUPPORTED, STORE_NOT_SELLING, PAYMENT_METHOD_UNAVAILABLE, PRODUCT_UNAVAILABLE, INSUFFICIENT_STOCK, or QUOTE_CHANGED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description COUPON_UNAVAILABLE */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 422 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getStoreCheckoutOptions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store checkout options retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "currency": "usd",
                         *       "shippingFee": 5000,
                         *       "deliveryCountries": [
                         *         "EG"
                         *       ],
                         *       "shippingPolicy": null,
                         *       "paymentMethods": [
                         *         "cash_on_delivery"
                         *       ],
                         *       "checkoutAvailable": true
                         *     }
                         */
                        data?: components["schemas"]["StoreCheckoutOptionsResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicProductsController_listCatalogCategories_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Store Product categories and their ancestors */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StorefrontCatalogCategoriesDto"];
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicCategoriesController_list_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Categories retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicCategoryListResponseDto"];
                    };
                };
            };
        };
    };
    PublicCategoriesController_get_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                categorySlug: string;
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Category retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicCategoryResponseDto"];
                    };
                };
            };
        };
    };
    PublicCategoriesController_products_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path: {
                categorySlug: string;
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Category Products retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicProductListResponseDto"];
                    };
                };
            };
        };
    };
    PublicProductsController_listPublishedProducts_v1: {
        parameters: {
            query?: {
                /** @description Shared category slug, including descendant categories */
                catalogCategory?: string;
                /** @description A single published Category slug */
                category?: string;
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Products retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicProductListResponseDto"];
                    };
                };
            };
            /** @description Invalid Store slug or list query */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    CommentsController_list_v1: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a previous page */
                cursor?: string;
                fields?: string;
                filter?: {
                    [key: string]: Record<string, never>;
                };
                limit?: number;
                search?: string;
                sort?: string;
            };
            header?: never;
            path: {
                productSlug: string;
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Comments retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["ProductCommentListDto"];
                    };
                };
            };
            /** @description Invalid list query */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Published product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicProductsController_getPublishedProduct_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published Product retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicProductResponseDto"];
                    };
                };
            };
            /** @description Invalid Store or Product slug */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Published Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PublicProductSearchController_storefront_v1: {
        parameters: {
            query: {
                /** @description Shared category slug, including descendant categories */
                catalogCategory?: string;
                limit?: number;
                offset?: number;
                q: string;
            };
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Matching Products */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["PublicProductSearchResponseDto"];
                    };
                };
            };
            /** @description Invalid Store slug or search query */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Product search is temporarily unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getStorefront: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Storefront retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StorefrontResponseDto"];
                    };
                };
            };
            /** @description Invalid Store slug */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    recordStorefrontView: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                storeSlug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordStorefrontViewDto"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    StoreInvitationsController_listUserInvitations_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User invitations retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreInvitationsController_getInvitation_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store invitation retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreInvitationsController_acceptInvitation_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store invitation accepted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreInvitationsController_rejectInvitation_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store invitation rejected successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreOwnerController_getStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found or you do not have store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreOwnerController_updateStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateStoreDto"];
            };
        };
        responses: {
            /** @description Store updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store is not active and cannot be modified */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found or you do not have store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreMembershipController_getAccess_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store access retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StoreAccessResponseDto"];
                    };
                };
            };
        };
    };
    StoreAnalysisController_report_v1: {
        parameters: {
            query?: {
                chartCurrency?: string;
                currency?: string;
                days?: 7 | 30 | 90;
                method?: "online" | "cash_on_delivery";
                page?: number;
                refresh?: "0" | "1";
                segment?: string;
                stockSort?: "available" | "reserved" | "product";
                table?: string;
                zone?: string;
            };
            header: {
                "x-expected-store-id": string;
            };
            path: {
                report: "overview" | "sales-orders" | "products-inventory" | "storefront";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store Analysis report */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AnalysisReportDto"];
                    };
                };
            };
        };
    };
    StoreAssistantController_executeCommand_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssistantCommandDto"];
            };
        };
        responses: {
            /** @description Store AI Assistant command accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getStoreCheckoutSettings: {
        parameters: {
            query?: never;
            header?: {
                /** @description Require the active organization to match this Store ID. */
                "x-expected-store-id"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store checkout settings retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "version": 0,
                         *       "currency": "usd",
                         *       "shippingFee": 0,
                         *       "deliveryCountries": [],
                         *       "shippingPolicy": null,
                         *       "cashOnDeliveryEnabled": false,
                         *       "onlineEnabled": false,
                         *       "onlineReady": false
                         *     }
                         */
                        data?: components["schemas"]["StoreCheckoutSettingsResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Owner or manager membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found for active organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACTIVE_STORE_CHANGED: the active Store no longer matches the requested Store */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    updateStoreCheckoutSettings: {
        parameters: {
            query?: never;
            header?: {
                /** @description Require the active organization to match this Store ID. */
                "x-expected-store-id"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateStoreCheckoutSettingsDto"];
            };
        };
        responses: {
            /** @description Store checkout settings updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "version": 1,
                         *       "currency": "usd",
                         *       "shippingFee": 5000,
                         *       "deliveryCountries": [
                         *         "EG"
                         *       ],
                         *       "shippingPolicy": "Delivery takes 2–5 business days.",
                         *       "cashOnDeliveryEnabled": true,
                         *       "onlineEnabled": true,
                         *       "onlineReady": false
                         *     }
                         */
                        data?: components["schemas"]["StoreCheckoutSettingsResponseDto"];
                    };
                };
            };
            /** @description Invalid complete settings body */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STALE_VERSION: settings changed concurrently, or ACTIVE_STORE_CHANGED: the active Store no longer matches the requested Store */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreOwnerController_closeStore_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseStoreDto"];
            };
        };
        responses: {
            /** @description Store closed successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Invalid Store lifecycle transition */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    listStoreCoupons: {
        parameters: {
            query?: {
                /** @description Start after this coupon code. */
                after?: string;
            };
            header?: {
                "x-expected-store-id"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store coupons retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StoreCouponListDto"];
                    };
                };
            };
            /** @description Store owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    createStoreCoupon: {
        parameters: {
            query?: never;
            header?: {
                "x-expected-store-id"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateStoreCouponDto"];
            };
        };
        responses: {
            /** @description Coupon created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StoreCouponDto"];
                    };
                };
            };
            /** @description Store owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Coupon code already exists in the Store or the active Store changed */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    deactivateStoreCoupon: {
        parameters: {
            query?: never;
            header?: {
                "x-expected-store-id"?: string;
            };
            path: {
                couponId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Coupon deactivated */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Store owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Coupon not found in the Store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreMembershipController_listInvitations_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store invitations retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreMembershipController_inviteMember_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InviteStoreMemberDto"];
            };
        };
        responses: {
            /** @description Store invitation created successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreMembershipController_cancelInvitation_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store invitation cancelled successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreMembershipController_leave_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description You left the store successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreOwnerController_uploadStoreLogo_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description Image file (max size: 5242880 bytes)
                     */
                    logo: string;
                };
            };
        };
        responses: {
            /** @description Store logo uploaded successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid file */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found or you do not have store */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreMembershipController_listMembers_v1: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store members retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreMembershipController_removeMember_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store member removed successfully */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    StoreMembershipController_updateMemberRole_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateStoreMemberRoleDto"];
            };
        };
        responses: {
            /** @description Store member role updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    listStoreOrders: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a prior page */
                cursor?: string;
                "filter[paymentMethod][eq]"?: "cash_on_delivery" | "online";
                "filter[status][eq]"?: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Orders retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "items": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000005",
                         *           "storeId": "01994c30-1000-7000-8000-000000000001",
                         *           "status": "preparing",
                         *           "paymentMethod": "cash_on_delivery",
                         *           "paymentStatus": "unpaid",
                         *           "currency": "usd",
                         *           "total": 5499,
                         *           "createdAt": "2026-09-17T12:00:00.000Z",
                         *           "updatedAt": "2026-09-17T12:10:00.000Z"
                         *         }
                         *       ],
                         *       "pageInfo": {
                         *         "nextCursor": null,
                         *         "hasNextPage": false
                         *       }
                         *     }
                         */
                        data?: components["schemas"]["OrderCursorPageDto"];
                    };
                };
            };
            /** @description INVALID_INPUT */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getStoreOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Order retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    cancelStoreOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StaffCancelOrderDto"];
            };
        };
        responses: {
            /** @description Order cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    deliverStoreOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeliverOrderDto"];
            };
        };
        responses: {
            /** @description Order delivered */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID or CASH_COLLECTION_NOT_APPLICABLE */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, CASH_COLLECTION_REQUIRED, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    prepareStoreOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrderVersionDto"];
            };
        };
        responses: {
            /** @description Order is preparing */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    retryStoreOrderRefund: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrderVersionDto"];
            };
        };
        responses: {
            /** @description Refund recovery queued */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STALE_VERSION, REFUND_NOT_RETRYABLE, PAYMENT_REVIEW_REQUIRED, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    returnStoreOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReturnToStoreOrderDto"];
            };
        };
        responses: {
            /** @description Order returned to Store */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID or ITEMS_RECEIPT_REQUIRED */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, INVENTORY_STATE_CONFLICT, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    shipStoreOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShipOrderDto"];
            };
        };
        responses: {
            /** @description Order shipped */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID or TRACKING_PAIR_REQUIRED */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description STORE_ROLE_REQUIRED or ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, INVENTORY_STATE_CONFLICT, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreMembershipController_getFullOrganization_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store organization retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    getStorePaymentConnection: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store payment connection retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "connected": false,
                         *       "ready": false,
                         *       "status": "not_connected",
                         *       "chargesEnabled": false,
                         *       "payoutsEnabled": false,
                         *       "cardPaymentsActive": false,
                         *       "requirementsDue": [],
                         *       "disabledReason": null,
                         *       "checkedAt": null
                         *     }
                         */
                        data?: components["schemas"]["StorePaymentConnectionResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Owner or manager membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found for active organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    createStorePaymentOnboarding: {
        parameters: {
            query?: never;
            header: {
                /** @description Stable UUID for safely retrying onboarding. */
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StorePaymentOnboardingRequestDto"];
            };
        };
        responses: {
            /** @description Hosted onboarding link created successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StorePaymentOnboardingResponseDto"];
                    };
                };
            };
            /** @description A valid Idempotency-Key is required */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found for active organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description PAYMENT_ACCOUNT_DEAUTHORIZED: automatic onboarding is disabled */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Stripe is unavailable; retry with the same key */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    refreshStorePaymentConnection: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StorePaymentOnboardingRequestDto"];
            };
        };
        responses: {
            /** @description Store payment readiness refreshed successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "connected": true,
                         *       "ready": true,
                         *       "status": "ready",
                         *       "chargesEnabled": true,
                         *       "payoutsEnabled": true,
                         *       "cardPaymentsActive": true,
                         *       "requirementsDue": [],
                         *       "disabledReason": null,
                         *       "checkedAt": "2026-09-15T12:00:00.000Z"
                         *     }
                         */
                        data?: components["schemas"]["StorePaymentConnectionResponseDto"];
                    };
                };
            };
            /** @description Request body must be empty */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Owner membership required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found for active organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Stripe is unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StoreCommentsController_delete_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                commentId: string;
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    StoreOrganizationController_listMyStores_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Store memberships retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["MyStoresResponseDto"];
                    };
                };
            };
        };
    };
    StoreOrganizationController_setActiveOrganization_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetActiveStoreOrganizationDto"];
            };
        };
        responses: {
            /** @description Active organization updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    SubscriptionsController_createCheckout_v1: {
        parameters: {
            query?: never;
            header: {
                /** @description Unique key for safely retrying this Checkout request */
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSubscriptionCheckoutDto"];
            };
        };
        responses: {
            /** @description Checkout session created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store or plan price not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Subscription already exists */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    SubscriptionsController_getCurrent_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Subscription retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    SubscriptionsController_createPortal_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBillingPortalDto"];
            };
        };
        responses: {
            /** @description Billing portal session created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid return URL */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Store or billing customer not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AccountController_deactivateAccount_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Account deactivated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Bad request. The account could not be deactivated. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized. The user must be authenticated to deactivate their account. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (3 requests / 60s). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AccountController_confirmReactivation_v1: {
        parameters: {
            query: {
                /** @description The reactivation token sent to the user via email */
                token: string;
                /** @description The user id associated with the reactivation token */
                userId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Account reactivated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid request. Either the query parameters (token, userId) failed validation, or the reactivation token is invalid/expired. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (5 requests / 60s). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AccountController_requestReactivation_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestReactivationDto"];
            };
        };
        responses: {
            /** @description Reactivation request processed (generic response regardless of account existence) */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Validation failed. The provided email is not a valid email address. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (3 requests / 5min). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AddressesController_list_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Addresses retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AddressListResponseDto"];
                    };
                };
            };
        };
    };
    AddressesController_create_v1: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAddressDto"];
            };
        };
        responses: {
            /** @description Address created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AddressResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description A user can have at most 5 saved addresses, or the Idempotency-Key was reused with a different request. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AddressesController_delete_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                addressId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Address deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Address not found. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AddressesController_update_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                addressId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAddressDto"];
            };
        };
        responses: {
            /** @description Address updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AddressResponseDto"];
                    };
                };
            };
            /** @description Address not found. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    AddressesController_setDefault_v1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                addressId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default address updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["AddressResponseDto"];
                    };
                };
            };
            /** @description Address not found. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    listMyCarts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cart summaries retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "items": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000010",
                         *           "storeId": "01994c30-1000-7000-8000-000000000011",
                         *           "version": 7,
                         *           "itemCount": 1,
                         *           "quantityCount": 2,
                         *           "subtotal": 5000,
                         *           "currency": "usd",
                         *           "activeCheckout": null,
                         *           "lastActivityAt": "2026-09-16T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["CartListResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE: the authenticated account is inactive or currently banned */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED: request rate limit exceeded */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    listMyCheckoutAttempts: {
        parameters: {
            query?: {
                cursor?: string;
                "filter[status][eq]"?: string;
                "filter[storeId][eq]"?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Checkout attempts retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["CheckoutAttemptPageDto"];
                    };
                };
            };
        };
    };
    getMyCheckoutAttempt: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attemptId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Checkout attempt retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StartCheckoutResponseDto"];
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    cancelMyCheckoutAttempt: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                attemptId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Checkout was already safely cancelled or expired */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StartCheckoutResponseDto"];
                    };
                };
            };
            /** @description Checkout cancellation is being reconciled */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["StartCheckoutResponseDto"];
                    };
                };
            };
            /** @description PAYMENT_ALREADY_COMPLETED or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    listMyFavorites: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Favorites retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["FavoritesDto"];
                    };
                };
            };
        };
    };
    addFavorite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Product saved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        data?: components["schemas"]["FavoriteDto"];
                    };
                };
            };
            /** @description Published Product not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description FAVORITES_LIMIT_REACHED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    removeFavorite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listMyOrders: {
        parameters: {
            query?: {
                /** @description Opaque cursor returned by a prior page */
                cursor?: string;
                "filter[paymentMethod][eq]"?: "cash_on_delivery" | "online";
                "filter[status][eq]"?: "placed" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";
                "filter[storeId][eq]"?: unknown;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Orders retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "items": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000005",
                         *           "storeId": "01994c30-1000-7000-8000-000000000001",
                         *           "status": "preparing",
                         *           "paymentMethod": "cash_on_delivery",
                         *           "paymentStatus": "unpaid",
                         *           "currency": "usd",
                         *           "total": 5499,
                         *           "createdAt": "2026-09-17T12:00:00.000Z",
                         *           "updatedAt": "2026-09-17T12:10:00.000Z"
                         *         }
                         *       ],
                         *       "pageInfo": {
                         *         "nextCursor": null,
                         *         "hasNextPage": false
                         *       }
                         *     }
                         */
                        data?: components["schemas"]["OrderCursorPageDto"];
                    };
                };
            };
            /** @description INVALID_INPUT */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    getMyOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Order retrieved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    cancelMyOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": string;
            };
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelOrderDto"];
            };
        };
        responses: {
            /** @description Order cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /**
                         * @example {
                         *       "id": "01994c30-1000-7000-8000-000000000005",
                         *       "version": 2,
                         *       "storeId": "01994c30-1000-7000-8000-000000000001",
                         *       "status": "preparing",
                         *       "paymentMethod": "cash_on_delivery",
                         *       "paymentStatus": "unpaid",
                         *       "currency": "usd",
                         *       "subtotal": 4999,
                         *       "shippingFee": 500,
                         *       "total": 5499,
                         *       "refundedAmount": 0,
                         *       "paymentReviewRequired": false,
                         *       "allowedActions": [
                         *         "ship",
                         *         "cancel"
                         *       ],
                         *       "accountContact": {
                         *         "email": "shopper@example.test",
                         *         "phoneNumber": "+15555550100"
                         *       },
                         *       "shippingAddress": {
                         *         "recipientName": "Sample Shopper",
                         *         "recipientPhone": "+15555550100",
                         *         "addressLine1": "100 Example Street",
                         *         "addressLine2": null,
                         *         "city": "Example City",
                         *         "region": null,
                         *         "postalCode": "10001",
                         *         "countryCode": "US"
                         *       },
                         *       "shippingPolicy": "Delivered in 3–5 business days.",
                         *       "items": [
                         *         {
                         *           "variantId": "01994c30-1000-7000-8000-000000000010",
                         *           "productId": "01994c30-1000-7000-8000-000000000011",
                         *           "name": "Sample product",
                         *           "variantTitle": "Standard",
                         *           "quantity": 1,
                         *           "unitPrice": 4999,
                         *           "lineTotal": 4999
                         *         }
                         *       ],
                         *       "carrier": null,
                         *       "trackingNumber": null,
                         *       "cancellationReason": null,
                         *       "preparedAt": "2026-09-17T12:10:00.000Z",
                         *       "shippedAt": null,
                         *       "deliveredAt": null,
                         *       "cancelledAt": null,
                         *       "returnedAt": null,
                         *       "createdAt": "2026-09-17T12:00:00.000Z",
                         *       "updatedAt": "2026-09-17T12:10:00.000Z",
                         *       "timeline": [
                         *         {
                         *           "id": "01994c30-1000-7000-8000-000000000020",
                         *           "version": 1,
                         *           "kind": "placed",
                         *           "previousStatus": null,
                         *           "nextStatus": "placed",
                         *           "actorAuthority": "shopper",
                         *           "actorUserId": "user-example",
                         *           "reason": null,
                         *           "createdAt": "2026-09-17T12:00:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        data?: components["schemas"]["OrderResponseDto"];
                    };
                };
            };
            /** @description Idempotency-Key must be a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authenticated session required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description ACCOUNT_UNAVAILABLE */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 403 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RESOURCE_NOT_FOUND */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 404 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description INVALID_ORDER_TRANSITION, STALE_VERSION, PAYMENT_REVIEW_REQUIRED, PAYMENT_NOT_CONFIRMED, or IDEMPOTENCY_CONFLICT */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description RATE_LIMITED */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PhoneController_remove_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Phone number removed successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Authentication is required. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PhoneController_confirmChange_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmPhoneChangeDto"];
            };
        };
        responses: {
            /** @description Phone number updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description The verification code is invalid or expired. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (5 requests / 5min). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PhoneController_requestChange_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestPhoneChangeDto"];
            };
        };
        responses: {
            /** @description Verification code sent successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description The phone number is invalid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Authentication is required. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Phone number is already verified. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 409 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (3 requests / 5min). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PhoneController_resetPassword_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetPhonePasswordDto"];
            };
        };
        responses: {
            /** @description Password reset successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description The OTP is invalid or expired. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    PhoneController_requestPasswordReset_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestPhonePasswordResetDto"];
            };
        };
        responses: {
            /** @description Password-reset OTP processed successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
        };
    };
    PhoneController_signIn_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PhoneSignInDto"];
            };
        };
        responses: {
            /** @description Signed in successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid phone number or password. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    UsersController_getProfile_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Profile retrieved successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Authentication is required. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    UsersController_updateProfile_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfileDto"];
            };
        };
        responses: {
            /** @description Profile updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Validation failed. One or more fields are invalid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized. The user must be authenticated to update their profile. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (10 requests / 60s). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    UsersController_uploadProfileImage_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description Image file (max size: 5242880 bytes)
                     */
                    profileImage: string;
                };
            };
        };
        responses: {
            /** @description Profile image uploaded successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Invalid file. Missing file, unsupported file type, or file exceeds the maximum allowed size. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Unauthorized. The user must be authenticated to upload a profile image. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (5 requests / 60s). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    UsersController_deleteProfileImage_v1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Profile image deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SuccessResponseDto"] & {
                        /** @example null */
                        data?: Record<string, never> | null;
                    };
                };
            };
            /** @description Unauthorized. The user must be authenticated to delete their profile image. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 401 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Too many requests. Rate limit exceeded (5 requests / 60s). */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 429 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
    StripeWebhookController_receive_v1: {
        parameters: {
            query?: never;
            header: {
                "stripe-signature": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    receiveStripeConnectWebhook: {
        parameters: {
            query?: never;
            header: {
                "stripe-signature": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Event durably received */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        received: true;
                    };
                };
            };
            /** @description Invalid signature, missing raw body, account or mismatched event mode */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 400 */
                        statusCode?: unknown;
                    };
                };
            };
            /** @description Durable storage failed; Stripe should retry */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponseDto"] & {
                        /** @example 503 */
                        statusCode?: unknown;
                    };
                };
            };
        };
    };
}
