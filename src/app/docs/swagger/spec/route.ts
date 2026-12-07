import { isAdminRequest } from "@/lib/auth/admin-guard";
import type { NextRequest } from "next/server";

const json = {
  "application/json": {
    schema: {
      type: "object",
    },
  },
};

const errorResponse = {
  description: "Error",
  content: json,
};

const okResponse = {
  description: "OK",
  content: json,
};

const openapi = {
  openapi: "3.0.1",
  info: {
    title: "MireaCoin API",
    version: "1.0.0",
    description:
      "OpenAPI specification for the main MireaCoin endpoints: auth, beta access, social feed, profiles, shop, achievements, notifications, and admin panel.",
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Auth" },
    { name: "Beta" },
    { name: "Social" },
    { name: "Profiles" },
    { name: "Shop" },
    { name: "Achievements" },
    { name: "Notifications" },
    { name: "Admin" },
  ],
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Sign in and create a session cookie",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/auth/session": {
      get: {
        tags: ["Auth"],
        summary: "Return current session user",
        responses: { "200": okResponse },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Clear session cookie",
        responses: { "200": okResponse },
      },
    },
    "/api/beta/apply": {
      post: {
        tags: ["Beta"],
        summary: "Create beta-test application",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BetaApplicationCreate" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
        },
      },
    },
    "/api/beta/complete-registration": {
      post: {
        tags: ["Beta"],
        summary: "Complete registration by invite token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CompleteRegistrationRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "409": errorResponse,
        },
      },
    },
    "/api/leaderboard": {
      get: {
        tags: ["Social"],
        summary: "Return student and group leaderboard",
        responses: { "200": okResponse },
      },
    },
    "/api/social/feed": {
      get: {
        tags: ["Social"],
        summary: "Return latest status feed items",
        parameters: [{ name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50 } }],
        responses: { "200": okResponse },
      },
    },
    "/api/social/status": {
      post: {
        tags: ["Social"],
        summary: "Create or update current user status",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text"],
                properties: { text: { type: "string", maxLength: 200 } },
              },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/social/active": {
      get: {
        tags: ["Social"],
        summary: "Return active users",
        responses: { "200": okResponse },
      },
    },
    "/api/social/heartbeat": {
      post: {
        tags: ["Social"],
        summary: "Update current user lastSeenAt",
        responses: {
          "200": okResponse,
          "401": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/social/report/user": {
      post: {
        tags: ["Social"],
        summary: "Report a public user profile",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserReportRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/social/report/status": {
      post: {
        tags: ["Social"],
        summary: "Report a status feed item",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StatusReportRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/users/{id}": {
      get: {
        tags: ["Profiles"],
        summary: "Return public user profile",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/users/{id}/view": {
      post: {
        tags: ["Profiles"],
        summary: "Register public profile view",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": okResponse,
          "401": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/user/me": {
      get: {
        tags: ["Profiles"],
        summary: "Return current user from session",
        responses: { "200": okResponse },
      },
      patch: {
        tags: ["Profiles"],
        summary: "Update public profile settings",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProfileUpdateRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "401": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/market": {
      get: {
        tags: ["Shop"],
        summary: "Return market catalog",
        responses: { "200": okResponse },
      },
    },
    "/api/market/purchase": {
      post: {
        tags: ["Shop"],
        summary: "Purchase market item",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["marketItemId"],
                properties: { marketItemId: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/inventory/select": {
      post: {
        tags: ["Shop"],
        summary: "Select active coin or VFX item",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { coinId: { type: "string" }, vfxId: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": okResponse,
          "401": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/achievements": {
      get: {
        tags: ["Achievements"],
        summary: "Return current user achievements",
        responses: {
          "200": okResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/achievements/unlock": {
      post: {
        tags: ["Achievements"],
        summary: "Unlock achievement for current user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["achievementId"],
                properties: { achievementId: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Return current user notifications",
        parameters: [{ name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } }],
        responses: {
          "200": okResponse,
          "401": errorResponse,
        },
      },
    },
    "/api/notifications/read": {
      post: {
        tags: ["Notifications"],
        summary: "Mark one or all notifications as read",
        responses: {
          "200": okResponse,
          "401": errorResponse,
          "404": errorResponse,
        },
      },
    },
    "/api/admin/beta-applications": {
      get: {
        tags: ["Admin"],
        summary: "List beta applications",
        parameters: [
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "offset", in: "query", schema: { type: "integer" } },
        ],
        responses: {
          "200": okResponse,
          "403": errorResponse,
        },
      },
    },
    "/api/admin/beta-applications/action": {
      post: {
        tags: ["Admin"],
        summary: "Approve, reject, or resend beta application invite",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BetaApplicationActionRequest" },
            },
          },
        },
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
      },
    },
    "/api/admin/analytics": {
      get: {
        tags: ["Admin"],
        summary: "Return admin analytics snapshot",
        responses: {
          "200": okResponse,
          "403": errorResponse,
        },
      },
    },
    "/api/admin/reports": {
      get: {
        tags: ["Admin"],
        summary: "List reports for moderation",
        responses: {
          "200": okResponse,
          "403": errorResponse,
        },
      },
      patch: {
        tags: ["Admin"],
        summary: "Moderate report",
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
      },
    },
    "/api/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List users",
        responses: {
          "200": okResponse,
          "403": errorResponse,
        },
      },
      patch: {
        tags: ["Admin"],
        summary: "Perform user admin action",
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
      },
    },
    "/api/admin/notifications": {
      get: {
        tags: ["Admin"],
        summary: "List sent system notification batches",
        responses: {
          "200": okResponse,
          "403": errorResponse,
        },
      },
      post: {
        tags: ["Admin"],
        summary: "Send system notification",
        responses: {
          "200": okResponse,
          "400": errorResponse,
          "403": errorResponse,
        },
      },
    },
  },
  components: {
    schemas: {
      LoginRequest: {
        type: "object",
        required: ["login", "password"],
        properties: {
          login: { type: "string", example: "ivan.ivanov@example.com" },
          password: { type: "string", example: "123456" },
          providerMode: { type: "string", enum: ["LKS", "ATTENDANCE"], example: "LKS" },
        },
      },
      BetaApplicationCreate: {
        type: "object",
        required: ["fullName", "email", "academicGroup", "requestedRole", "consent"],
        properties: {
          fullName: { type: "string" },
          email: { type: "string", format: "email" },
          academicGroup: { type: "string" },
          requestedRole: { type: "string" },
          whyJoinBeta: { type: "string" },
          telegramUrl: { type: "string" },
          vkUrl: { type: "string" },
          consent: { type: "boolean" },
        },
      },
      CompleteRegistrationRequest: {
        type: "object",
        required: ["token", "email", "password", "passwordConfirm"],
        properties: {
          token: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
          passwordConfirm: { type: "string", minLength: 8 },
        },
      },
      UserReportRequest: {
        type: "object",
        required: ["targetUserId", "reason"],
        properties: {
          targetUserId: { type: "string" },
          reason: { type: "string", enum: ["spam", "abuse", "inappropriate", "other"] },
        },
      },
      StatusReportRequest: {
        type: "object",
        required: ["targetStatusId", "reason"],
        properties: {
          targetStatusId: { type: "string" },
          reason: { type: "string", enum: ["spam", "abuse", "inappropriate", "other"] },
        },
      },
      ProfileUpdateRequest: {
        type: "object",
        properties: {
          bio: { type: "string" },
          showInventory: { type: "boolean" },
          showGroup: { type: "boolean" },
          showTelegram: { type: "boolean" },
          showVk: { type: "boolean" },
          showMax: { type: "boolean" },
          telegramUrl: { type: "string" },
          vkUrl: { type: "string" },
          maxUrl: { type: "string" },
        },
      },
      BetaApplicationActionRequest: {
        type: "object",
        required: ["applicationId", "action"],
        properties: {
          applicationId: { type: "integer" },
          action: { type: "string", enum: ["approve", "reject", "resend"] },
          comment: { type: "string" },
        },
      },
    },
  },
};

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(openapi), {
    headers: { "Content-Type": "application/json" },
  });
}
