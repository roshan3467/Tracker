import { z } from 'zod';
import { insertTaskSchema, tasks, users, teams, teamMembers, insertTeamSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/tasks',
      input: z.object({
        search: z.string().optional(),
        category: z.string().optional(),
        status: z.string().optional(),
        assignedToId: z.string().optional(),
        teamId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tasks',
      input: insertTaskSchema.extend({ sendEmail: z.boolean().optional() }),
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/tasks/:id',
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/tasks/:id',
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    // Bulk import
    import: {
      method: 'POST' as const,
      path: '/api/tasks/import',
      input: z.array(insertTaskSchema),
      responses: {
        201: z.array(z.custom<typeof tasks.$inferSelect>()),
      }
    }
  },
  // We also need users list for assignment dropdown
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users',
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/users/:id',
      responses: {
        204: z.void(),
      }
    },
    tasks: {
      method: 'GET' as const,
      path: '/api/users/:id/tasks',
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>()),
      }
    }
  },
  categories: {
    list: {
      method: 'GET' as const,
      path: '/api/categories',
      responses: {
        200: z.array(z.object({ id: z.number(), name: z.string() })),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/categories',
      input: z.object({ name: z.string() }),
      responses: {
        201: z.object({ id: z.number(), name: z.string() }),
      }
    }
  },
  teams: {
    list: {
      method: 'GET' as const,
      path: '/api/teams',
      responses: {
        200: z.array(z.custom<typeof teams.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/teams/:id',
      responses: {
        200: z.object({
          team: z.custom<typeof teams.$inferSelect>(),
          members: z.array(z.custom<typeof teamMembers.$inferSelect>())
        }),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/teams',
      input: insertTeamSchema,
      responses: {
        201: z.custom<typeof teams.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    addMember: {
      method: 'POST' as const,
      path: '/api/teams/:id/members',
      input: z.object({ userId: z.string(), role: z.string().optional() }),
      responses: {
        201: z.custom<typeof teamMembers.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    removeMember: {
      method: 'DELETE' as const,
      path: '/api/teams/:id/members/:userId',
      responses: {
        204: z.void(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
