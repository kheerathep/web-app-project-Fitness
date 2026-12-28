import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym } from '@/lib/db/models';
import { requireRole, handleApiError } from '@/lib/auth/rbac';
import { AMENITY_KEYS, createGymSchema, gymQuerySchema } from '@/lib/validators/gym';
import {
  escapeRegex,
  serializeGym,
  slugify,
  type SerializedGymInput,
} from '@/lib/services/serializers';
import type { AmenityKey, GymDTO } from '@/types/domain';

const ALLOWED_AMENITY_SET = new Set<string>(AMENITY_KEYS);

const SORT_ALIAS_MAP: Record<string, string> = {
  rating: 'rating_desc',
  distance: 'nearest',
};

function buildSortSpec(sort: string): Record<string, 1 | -1> {
  switch (sort) {
    case 'rating_desc':
      return { ratingAvg: -1, reviewsCount: -1, createdAt: -1 };
    case 'price_asc':
      return { startingPrice: 1, ratingAvg: -1 };
    case 'price_desc':
      return { startingPrice: -1, ratingAvg: -1 };
    case 'newest':
      return { createdAt: -1 };
    case 'featured':
    default:
      return { verified: -1, ratingAvg: -1, reviewsCount: -1, createdAt: -1 };
  }
}

async function generateUniqueSlug(baseText: string): Promise<string> {
  const base = slugify(baseText);
  let candidate = base;
  let counter = 2;

  while (await Gym.exists({ slug: candidate })) {
    candidate = `${base}-${counter}`;
    counter += 1;
    if (counter > 50) {
      candidate = `${base}-${Date.now().toString(36)}`;
      break;
    }
  }
  return candidate;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const sp = url.searchParams;
    const scope = sp.get('scope')?.trim() || 'public';

    const rawSort = sp.get('sort')?.trim() || 'featured';
    const mappedSort = SORT_ALIAS_MAP[rawSort] ?? rawSort;

    const rawParams: Record<string, string> = {};
    sp.forEach((value, key) => {
      if (key === 'scope') return;
      if (value !== '') {
        rawParams[key] = key === 'sort' ? mappedSort : value;
      }
    });
    if (!rawParams.sort) rawParams.sort = mappedSort;

    const query = gymQuerySchema.parse(rawParams);

    await connectDB();

    const filter: Record<string, unknown> = {};

    if (scope === 'mine') {
      const user = await requireRole(['GYM_OWNER', 'ADMIN']);
      filter.ownerId = new mongoose.Types.ObjectId(user.id);
      if (query.status) filter.status = query.status;
    } else if (scope === 'all') {
      await requireRole(['ADMIN']);
      if (query.status) filter.status = query.status;
    } else {
      filter.status = 'APPROVED';
    }

    if (query.district) {
      filter.district = { $regex: `^${escapeRegex(query.district)}$`, $options: 'i' };
    }

    if (query.priceUnit) {
      filter.priceUnit = query.priceUnit;
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (query.minPrice !== undefined) priceFilter.$gte = query.minPrice;
      if (query.maxPrice !== undefined) priceFilter.$lte = query.maxPrice;
      filter.startingPrice = priceFilter;
    }

    if (query.amenities) {
      const keys = query.amenities
        .split(',')
        .map((k) => k.trim())
        .filter((k): k is AmenityKey => ALLOWED_AMENITY_SET.has(k));
      if (keys.length > 0) {
        filter['amenities.key'] = { $all: keys };
      }
    }

    if (query.is24Hours === 'true') {
      filter.is24Hours = true;
    } else if (query.is24Hours === 'false') {
      filter.is24Hours = false;
    }

    if (query.verified === 'true') {
      filter.verified = true;
    } else if (query.verified === 'false') {
      filter.verified = false;
    }

    if (query.minRating !== undefined) {
      filter.ratingAvg = { $gte: query.minRating };
    }

    if (query.q) {
      const rx = { $regex: escapeRegex(query.q), $options: 'i' };
      filter.$or = [
        { 'name.th': rx },
        { 'name.en': rx },
        { 'name.cn': rx },
        { 'address.th': rx },
        { 'address.en': rx },
        { 'address.cn': rx },
        { district: rx },
        { tags: rx },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const hasGeo = query.lat !== undefined && query.lng !== undefined;

    let gyms: GymDTO[] = [];
    let total = 0;

    if (hasGeo) {
      const geoNearStage: Record<string, unknown> = {
        near: { type: 'Point', coordinates: [query.lng!, query.lat!] },
        distanceField: 'distanceMeters',
        spherical: true,
        query: filter,
      };

      if (query.radiusKm !== undefined) {
        geoNearStage.maxDistance = query.radiusKm * 1000;
      }

      const pipeline: mongoose.PipelineStage[] = [
        { $geoNear: geoNearStage as mongoose.PipelineStage.GeoNear['$geoNear'] },
        {
          $addFields: {
            distanceKm: {
              $round: [{ $divide: ['$distanceMeters', 1000] }, 2],
            },
          },
        },
      ];

      if (query.sort !== 'nearest') {
        pipeline.push({ $sort: buildSortSpec(query.sort) });
      }

      pipeline.push({
        $facet: {
          items: [{ $skip: skip }, { $limit: query.limit }],
          total: [{ $count: 'count' }],
        },
      });

      const [result] = await Gym.aggregate<{
        items: SerializedGymInput[];
        total: Array<{ count: number }>;
      }>(pipeline);

      gyms = (result?.items ?? []).map(serializeGym);
      total = result?.total?.[0]?.count ?? 0;
    } else {
      const sortSpec = buildSortSpec(query.sort);
      const [docs, count] = await Promise.all([
        Gym.find(filter).sort(sortSpec).skip(skip).limit(query.limit).lean(),
        Gym.countDocuments(filter),
      ]);

      gyms = (docs as unknown as SerializedGymInput[]).map(serializeGym);
      total = count;
    }

    return NextResponse.json({
      success: true,
      data: gyms,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(['GYM_OWNER', 'ADMIN']);
    const body = await req.json();
    const parsed = createGymSchema.parse(body);

    await connectDB();

    const slug = await generateUniqueSlug(parsed.slug || parsed.name.en || parsed.name.th);
    const isAdmin = user.role === 'ADMIN';

    const priceFormatted = parsed.startingPrice.toLocaleString('en-US');
    const unitTh = parsed.priceUnit === 'day' ? 'วัน' : 'เดือน';
    const unitEn = parsed.priceUnit === 'day' ? 'day' : 'month';
    const unitCn = parsed.priceUnit === 'day' ? '天' : '月';

    const priceLabel = parsed.priceLabel ?? {
      th: `฿${priceFormatted}/${unitTh}`,
      en: `฿${priceFormatted}/${unitEn}`,
      cn: `฿${priceFormatted}/${unitCn}`,
    };

    const openingHours = parsed.openingHours ?? {
      status: parsed.is24Hours
        ? { th: 'เปิด 24 ชั่วโมง', en: 'Open 24 Hours', cn: '24小时营业' }
        : { th: 'เปิดให้บริการทุกวัน', en: 'Open Daily', cn: '每日营业' },
      days: [
        {
          day: { th: 'ทุกวัน', en: 'Daily', cn: '每日' },
          time: parsed.is24Hours
            ? { th: '24 ชั่วโมง', en: '24 Hours', cn: '24小时' }
            : { th: '06:00 - 22:00', en: '06:00 - 22:00', cn: '06:00 - 22:00' },
        },
      ],
    };

    const gym = await Gym.create({
      slug,
      name: parsed.name,
      description: parsed.description,
      address: parsed.address,
      district: parsed.district,
      location: {
        type: 'Point',
        coordinates: [parsed.lng, parsed.lat],
      },
      startingPrice: parsed.startingPrice,
      priceUnit: parsed.priceUnit,
      priceLabel,
      plans: parsed.plans,
      amenities: parsed.amenities,
      openingHours,
      is24Hours: parsed.is24Hours,
      tags: parsed.tags,
      website: parsed.website ?? '',
      contact: parsed.contact,
      thumbnailUrl: parsed.thumbnailUrl,
      coverImageUrl: parsed.coverImageUrl,
      gallery: parsed.gallery,
      ownerId: new mongoose.Types.ObjectId(user.id),
      status: isAdmin ? 'APPROVED' : 'PENDING',
      verified: isAdmin,
      rejectionReason: null,
      ratingAvg: 0,
      reviewsCount: 0,
    });

    return NextResponse.json(
      {
        success: true,
        data: serializeGym(gym.toObject() as unknown as SerializedGymInput),
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
