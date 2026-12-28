export function getOpenApiSpec(serverUrl?: string) {
  const baseUrl =
    serverUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    'http://localhost:3000';

  return {
    openapi: '3.0.3',
    info: {
      title: 'NakhonFit v2 API',
      version: '2.0.0',
      description:
        'Full-stack REST API for discovering, comparing, reviewing, and booking trial passes at fitness centers across Nakhon Pathom, Thailand. Supports RBAC for Members (USER), Gym Owners (GYM_OWNER), and Administrators (ADMIN), plus public guest trial bookings with QR pass generation.',
      contact: {
        name: 'NakhonFit Engineering',
      },
    },
    servers: [
      {
        url: baseUrl.replace(/\/+$/, ''),
        description: 'Current API server',
      },
    ],
    tags: [
      { name: 'Auth', description: 'Registration and session endpoints' },
      { name: 'Gyms', description: 'Gym discovery, geospatial search, and owner CRUD' },
      { name: 'Reviews', description: 'Gym ratings, breakdown, and member reviews' },
      { name: 'Favorites', description: 'Saved gyms for authenticated members' },
      { name: 'Bookings', description: 'Public guest/member trial bookings and QR passes' },
      { name: 'Partner', description: 'Gym owner analytics and management' },
      { name: 'Admin', description: 'Moderation, user RBAC, and platform analytics' },
      { name: 'Uploads', description: 'Validated image uploads for gym listings' },
      { name: 'Meta', description: 'OpenAPI specification metadata' },
    ],
    components: {
      securitySchemes: {
        sessionCookie: {
          type: 'apiKey',
          in: 'cookie',
          name: 'authjs.session-token',
          description:
            'Auth.js (NextAuth v5) JWT session cookie issued after signing in via /api/auth/callback/credentials or Google OAuth.',
        },
      },
      schemas: {
        LocalizedString: {
          type: 'object',
          required: ['th', 'en', 'cn'],
          properties: {
            th: { type: 'string', example: 'เจ็ตส์ ฟิตเนส เซ็นทรัล นครปฐม' },
            en: { type: 'string', example: 'Jetts Fitness Central Nakhon Pathom' },
            cn: { type: 'string', example: 'Jetts 健身中心 佛统尚泰' },
          },
        },
        ErrorResponse: {
          type: 'object',
          required: ['success', 'error'],
          properties: {
            success: { type: 'boolean', enum: [false] },
            error: { type: 'string', example: 'Validation failed' },
            code: { type: 'string', example: 'VALIDATION_ERROR' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 24 },
            total: { type: 'integer', example: 16 },
            totalPages: { type: 'integer', example: 1 },
          },
        },
        GymPlan: {
          type: 'object',
          required: ['name', 'price', 'priceNumeric', 'duration'],
          properties: {
            name: { $ref: '#/components/schemas/LocalizedString' },
            price: { $ref: '#/components/schemas/LocalizedString' },
            priceNumeric: { type: 'number', example: 1495 },
            duration: { type: 'string', enum: ['day', 'month'] },
            perks: {
              type: 'array',
              items: { $ref: '#/components/schemas/LocalizedString' },
            },
          },
        },
        GymAmenity: {
          type: 'object',
          required: ['key', 'icon', 'name'],
          properties: {
            key: {
              type: 'string',
              enum: [
                'free_weights',
                'cardio',
                'ac',
                'showers',
                'parking',
                'wifi',
                'locker',
                'trainer',
                'classes',
                'sauna',
                'pool',
                '24hr',
              ],
            },
            icon: { type: 'string', example: 'dumbbell' },
            name: { $ref: '#/components/schemas/LocalizedString' },
          },
        },
        GymDTO: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '67f1234567890abcdef12345' },
            slug: { type: 'string', example: 'jetts-central-nakhon-pathom' },
            name: { $ref: '#/components/schemas/LocalizedString' },
            description: { $ref: '#/components/schemas/LocalizedString' },
            address: { $ref: '#/components/schemas/LocalizedString' },
            district: { type: 'string', example: 'Mueang Nakhon Pathom' },
            location: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['Point'] },
                coordinates: {
                  type: 'array',
                  items: { type: 'number' },
                  example: [100.064, 13.8199],
                },
              },
            },
            lat: { type: 'number', example: 13.8199 },
            lng: { type: 'number', example: 100.064 },
            startingPrice: { type: 'number', example: 1495 },
            priceUnit: { type: 'string', enum: ['day', 'month'] },
            priceLabel: { $ref: '#/components/schemas/LocalizedString' },
            plans: { type: 'array', items: { $ref: '#/components/schemas/GymPlan' } },
            amenities: { type: 'array', items: { $ref: '#/components/schemas/GymAmenity' } },
            is24Hours: { type: 'boolean', example: true },
            tags: { type: 'array', items: { type: 'string' } },
            website: { type: 'string' },
            contact: { type: 'string', example: '034 100 999' },
            thumbnailUrl: { type: 'string', example: '/images/gyms/gym-1-thumb.jpg' },
            coverImageUrl: { type: 'string', example: '/images/gyms/gym-1-cover.jpg' },
            gallery: { type: 'array', items: { type: 'string' } },
            ownerId: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] },
            rejectionReason: { type: 'string', nullable: true },
            verified: { type: 'boolean' },
            ratingAvg: { type: 'number', example: 4.7 },
            reviewsCount: { type: 'integer', example: 3 },
            distanceKm: { type: 'number', nullable: true, example: 1.42 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateGymInput: {
          type: 'object',
          required: [
            'name',
            'description',
            'address',
            'district',
            'lat',
            'lng',
            'startingPrice',
            'thumbnailUrl',
            'coverImageUrl',
          ],
          properties: {
            name: { $ref: '#/components/schemas/LocalizedString' },
            slug: { type: 'string' },
            description: { $ref: '#/components/schemas/LocalizedString' },
            address: { $ref: '#/components/schemas/LocalizedString' },
            district: { type: 'string', example: 'Mueang Nakhon Pathom' },
            lat: { type: 'number', example: 13.8199 },
            lng: { type: 'number', example: 100.064 },
            startingPrice: { type: 'number', example: 1200 },
            priceUnit: { type: 'string', enum: ['day', 'month'], default: 'month' },
            priceLabel: { $ref: '#/components/schemas/LocalizedString' },
            plans: { type: 'array', items: { $ref: '#/components/schemas/GymPlan' } },
            amenities: { type: 'array', items: { $ref: '#/components/schemas/GymAmenity' } },
            is24Hours: { type: 'boolean', default: false },
            tags: { type: 'array', items: { type: 'string' } },
            website: { type: 'string' },
            contact: { type: 'string' },
            thumbnailUrl: { type: 'string' },
            coverImageUrl: { type: 'string' },
            gallery: { type: 'array', items: { type: 'string' } },
          },
        },
        RatingBreakdown: {
          type: 'object',
          properties: {
            '5': { type: 'integer', example: 10 },
            '4': { type: 'integer', example: 4 },
            '3': { type: 'integer', example: 1 },
            '2': { type: 'integer', example: 0 },
            '1': { type: 'integer', example: 0 },
            total: { type: 'integer', example: 15 },
            average: { type: 'number', example: 4.6 },
          },
        },
        ReviewDTO: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            gymId: { type: 'string' },
            userId: { type: 'string' },
            userName: { type: 'string', example: 'Napat Member' },
            userAvatar: { type: 'string', nullable: true },
            rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
            comment: { type: 'string', example: 'Spotless club and great machines.' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        TrialBookingDTO: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            bookingCode: { type: 'string', example: 'NF-7K3M9Q' },
            gymId: { type: 'string' },
            gymName: { $ref: '#/components/schemas/LocalizedString' },
            gymSlug: { type: 'string' },
            gymThumbnailUrl: { type: 'string' },
            gymAddress: { $ref: '#/components/schemas/LocalizedString' },
            gymContact: { type: 'string' },
            userId: { type: 'string', nullable: true },
            guestName: { type: 'string', example: 'Arisa Wong' },
            guestEmail: { type: 'string', example: 'arisa@example.com' },
            guestPhone: { type: 'string', example: '089 321 4455' },
            planName: { type: 'string', example: 'Monthly' },
            preferredDate: { type: 'string', example: '2026-12-30' },
            timeSlot: { type: 'string', example: '18:00 - 19:00' },
            notes: { type: 'string' },
            status: {
              type: 'string',
              enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'],
            },
            checkedInAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateBookingInput: {
          type: 'object',
          required: [
            'gymId',
            'guestName',
            'guestEmail',
            'guestPhone',
            'planName',
            'preferredDate',
            'timeSlot',
          ],
          properties: {
            gymId: { type: 'string', example: 'jetts-central-nakhon-pathom' },
            guestName: { type: 'string', example: 'Arisa Wong' },
            guestEmail: { type: 'string', format: 'email', example: 'arisa@example.com' },
            guestPhone: { type: 'string', example: '089 321 4455' },
            planName: { type: 'string', example: 'Day Pass Trial' },
            preferredDate: { type: 'string', example: '2026-12-30' },
            timeSlot: { type: 'string', example: '18:00 - 19:00' },
            notes: { type: 'string', example: 'First time visiting' },
          },
        },
        UserDTO: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string', example: 'Napat Member' },
            email: { type: 'string', format: 'email', example: 'user@nakhonfit.demo' },
            role: { type: 'string', enum: ['USER', 'GYM_OWNER', 'ADMIN'] },
            provider: { type: 'string', enum: ['credentials', 'google'] },
            avatar: { type: 'string', nullable: true },
            phone: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user or gym owner account',
          description:
            'Rate-limited (10 requests / 15 min per IP). Public registration can only assign USER or GYM_OWNER; ADMIN is strictly blocked.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'Somchai Fit' },
                    email: { type: 'string', format: 'email', example: 'somchai@example.com' },
                    password: { type: 'string', minLength: 8, example: 'StrongPass123!' },
                    phone: { type: 'string', example: '081 234 5678' },
                    role: { type: 'string', enum: ['USER', 'GYM_OWNER'], default: 'USER' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Account created',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', enum: [true] },
                      data: { $ref: '#/components/schemas/UserDTO' },
                    },
                  },
                },
              },
            },
            '400': { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            '409': { description: 'Email already exists' },
            '429': { description: 'Rate limited' },
          },
        },
      },
      '/api/gyms': {
        get: {
          tags: ['Gyms'],
          summary: 'List and search gyms (supports MongoDB $geoNear)',
          parameters: [
            { name: 'scope', in: 'query', schema: { type: 'string', enum: ['public', 'mine', 'all'], default: 'public' } },
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search TH/EN/CN name, district, address, or tags' },
            { name: 'district', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
            { name: 'priceUnit', in: 'query', schema: { type: 'string', enum: ['day', 'month'] } },
            { name: 'amenities', in: 'query', schema: { type: 'string' }, description: 'Comma-separated amenity keys' },
            { name: 'is24Hours', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
            { name: 'verified', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
            { name: 'minRating', in: 'query', schema: { type: 'number' } },
            { name: 'lat', in: 'query', schema: { type: 'number' } },
            { name: 'lng', in: 'query', schema: { type: 'number' } },
            { name: 'radiusKm', in: 'query', schema: { type: 'number' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['featured', 'rating_desc', 'rating', 'price_asc', 'price_desc', 'nearest', 'distance', 'newest'] } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 24 } },
          ],
          responses: {
            '200': {
              description: 'Paginated gym list',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', enum: [true] },
                      data: { type: 'array', items: { $ref: '#/components/schemas/GymDTO' } },
                      meta: { $ref: '#/components/schemas/PaginationMeta' },
                    },
                  },
                },
              },
            },
            '401': { description: 'Auth required for scope=mine/all' },
            '403': { description: 'Forbidden for requested scope' },
          },
        },
        post: {
          tags: ['Gyms'],
          summary: 'Create a new gym listing',
          security: [{ sessionCookie: [] }],
          description: 'Requires GYM_OWNER (created as PENDING) or ADMIN (created as APPROVED & verified).',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/CreateGymInput' } },
            },
          },
          responses: {
            '201': { description: 'Gym created' },
            '400': { description: 'Validation error' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
          },
        },
      },
      '/api/gyms/{id}': {
        get: {
          tags: ['Gyms'],
          summary: 'Get gym details by ObjectId or slug',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': {
              description: 'Gym details with rating breakdown and favorite status',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', enum: [true] },
                      data: {
                        type: 'object',
                        properties: {
                          gym: { $ref: '#/components/schemas/GymDTO' },
                          ratingBreakdown: { $ref: '#/components/schemas/RatingBreakdown' },
                          isFavorited: { type: 'boolean' },
                        },
                      },
                    },
                  },
                },
              },
            },
            '404': { description: 'Gym not found' },
          },
        },
        patch: {
          tags: ['Gyms'],
          summary: 'Update a gym listing (owner or ADMIN)',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateGymInput' } } },
          },
          responses: {
            '200': { description: 'Updated gym' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Not the gym owner' },
            '404': { description: 'Gym not found' },
          },
        },
        delete: {
          tags: ['Gyms'],
          summary: 'Delete a gym and linked reviews, favorites, and bookings',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Deleted' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Not the gym owner' },
            '404': { description: 'Gym not found' },
          },
        },
      },
      '/api/gyms/{id}/reviews': {
        get: {
          tags: ['Reviews'],
          summary: 'List reviews and rating breakdown for a gym',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Reviews, ratingBreakdown, and current userReview' },
            '404': { description: 'Gym not found' },
          },
        },
        post: {
          tags: ['Reviews'],
          summary: 'Create or update the authenticated user review for a gym',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['rating', 'comment'],
                  properties: {
                    rating: { type: 'integer', minimum: 1, maximum: 5 },
                    comment: { type: 'string', minLength: 5, maxLength: 1000 },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Review updated' },
            '201': { description: 'Review created' },
            '401': { description: 'Unauthorized' },
          },
        },
      },
      '/api/gyms/{id}/reviews/{reviewId}': {
        delete: {
          tags: ['Reviews'],
          summary: 'Delete a review (author or ADMIN)',
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
            { name: 'reviewId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Review deleted' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
            '404': { description: 'Not found' },
          },
        },
      },
      '/api/favorites': {
        get: {
          tags: ['Favorites'],
          summary: 'Get authenticated user favorite gyms',
          security: [{ sessionCookie: [] }],
          responses: {
            '200': { description: 'Favorite gyms and IDs' },
            '401': { description: 'Unauthorized' },
          },
        },
        post: {
          tags: ['Favorites'],
          summary: 'Toggle a gym favorite for the authenticated user',
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['gymId'],
                  properties: { gymId: { type: 'string' } },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Unfavorited' },
            '201': { description: 'Favorited' },
            '401': { description: 'Unauthorized' },
          },
        },
      },
      '/api/bookings': {
        post: {
          tags: ['Bookings'],
          summary: 'Create a trial booking (public guest or authenticated member)',
          description: 'Rate-limited (10 requests / 10 min per IP). Returns booking DTO and QR code data URL.',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateBookingInput' } } },
          },
          responses: {
            '201': { description: 'Booking created with NF-XXXXXX code and QR pass' },
            '400': { description: 'Validation error' },
            '429': { description: 'Rate limited' },
          },
        },
        get: {
          tags: ['Bookings'],
          summary: 'List bookings (personal, partner, or admin view)',
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'view', in: 'query', schema: { type: 'string', enum: ['mine', 'partner', 'all'], default: 'mine' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] } },
            { name: 'gymId', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 25 } },
          ],
          responses: {
            '200': { description: 'Paginated bookings list' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
          },
        },
      },
      '/api/bookings/track': {
        get: {
          tags: ['Bookings'],
          summary: 'Public lookup of a booking pass by booking code',
          parameters: [
            { name: 'code', in: 'query', required: true, schema: { type: 'string', example: 'NF-100101' } },
          ],
          responses: {
            '200': { description: 'Booking status (guest email/phone masked), QR data URL, and gym coordinates' },
            '400': { description: 'Invalid code format' },
            '404': { description: 'Booking not found' },
          },
        },
      },
      '/api/bookings/{id}/status': {
        patch: {
          tags: ['Bookings'],
          summary: 'Transition booking status with RBAC and state-machine enforcement',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status'],
                  properties: {
                    status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Updated booking' },
            '400': { description: 'Invalid status transition' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
            '404': { description: 'Not found' },
          },
        },
      },
      '/api/partner/analytics': {
        get: {
          tags: ['Partner'],
          summary: 'Partner dashboard analytics scoped to owned gyms',
          security: [{ sessionCookie: [] }],
          responses: {
            '200': { description: 'PartnerAnalyticsDTO' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
          },
        },
      },
      '/api/admin/gyms/{id}/review': {
        patch: {
          tags: ['Admin'],
          summary: 'Approve, reject, or reset a gym listing submission',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status'],
                  properties: {
                    status: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] },
                    rejectionReason: { type: 'string', nullable: true },
                    verified: { type: 'boolean' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Updated gym moderation state' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Admin role required' },
            '404': { description: 'Gym not found' },
          },
        },
      },
      '/api/admin/analytics': {
        get: {
          tags: ['Admin'],
          summary: 'Platform-wide analytics aggregations for admin console',
          security: [{ sessionCookie: [] }],
          responses: {
            '200': { description: 'AnalyticsDTO' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Admin role required' },
          },
        },
      },
      '/api/admin/users': {
        get: {
          tags: ['Admin'],
          summary: 'List platform users (passwordHash never exposed)',
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'role', in: 'query', schema: { type: 'string', enum: ['USER', 'GYM_OWNER', 'ADMIN'] } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          ],
          responses: {
            '200': { description: 'Paginated UserDTO list' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Admin role required' },
          },
        },
      },
      '/api/admin/users/{id}': {
        patch: {
          tags: ['Admin'],
          summary: 'Update a user role (prevents admin self-demotion)',
          security: [{ sessionCookie: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['role'],
                  properties: { role: { type: 'string', enum: ['USER', 'GYM_OWNER', 'ADMIN'] } },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Updated UserDTO' },
            '400': { description: 'Invalid ID or self-demotion blocked' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Admin role required' },
            '404': { description: 'User not found' },
          },
        },
      },
      '/api/admin/reviews': {
        get: {
          tags: ['Admin'],
          summary: 'List recent reviews with gym name/slug for moderation',
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'gymId', in: 'query', schema: { type: 'string' } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          ],
          responses: {
            '200': { description: 'Paginated moderation review list' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Admin role required' },
          },
        },
      },
      '/api/upload': {
        post: {
          tags: ['Uploads'],
          summary: 'Upload a validated gym image (JPEG, PNG, WebP <= 5MB)',
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  required: ['file'],
                  properties: {
                    file: { type: 'string', format: 'binary' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Uploaded image URL',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', enum: [true] },
                      data: {
                        type: 'object',
                        properties: { url: { type: 'string', example: '/uploads/1735000000-gym-cover.jpg' } },
                      },
                    },
                  },
                },
              },
            },
            '400': { description: 'Invalid file type, size, or missing file' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
          },
        },
      },
      '/api/openapi.json': {
        get: {
          tags: ['Meta'],
          summary: 'Serve this OpenAPI 3.0.3 JSON specification',
          responses: {
            '200': { description: 'OpenAPI JSON document' },
          },
        },
      },
    },
  };
}
