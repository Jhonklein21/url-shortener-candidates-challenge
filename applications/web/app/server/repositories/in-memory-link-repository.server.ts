import { DuplicateCodeError } from "@url-shortener/engine";
import type {
  CreateLinkInput,
  LinkRepository,
  ShortLink,
} from "@url-shortener/engine";

const store = new Map<string, ShortLink>();

/**
 * In-memory implementation of the LinkRepository port.
 *
 * Temporary: keeps the app fully functional after the domain refactor and
 * proves the port is honest (any implementation works). It is replaced by
 * the Prisma repository in the next step. State lives in a module-level
 * Map, so all requests in a process share it, matching the baseline
 * behavior — including its loss on restart, which is the exact defect
 * persistence fixes.
 */
export class InMemoryLinkRepository implements LinkRepository {
  async create(input: CreateLinkInput): Promise<ShortLink> {
    if (store.has(input.code)) {
      throw new DuplicateCodeError(input.code);
    }
    const link: ShortLink = {
      code: input.code,
      url: input.url,
      clicks: 0,
      lastClickedAt: null,
      createdAt: new Date(),
    };
    store.set(link.code, link);
    return link;
  }

  async findByCode(code: string): Promise<ShortLink | null> {
    return store.get(code) ?? null;
  }

  async incrementClicks(code: string, clickedAt: Date): Promise<ShortLink | null> {
    const current = store.get(code);
    if (!current) {
      return null;
    }
    const updated: ShortLink = {
      ...current,
      clicks: current.clicks + 1,
      lastClickedAt: clickedAt,
    };
    store.set(code, updated);
    return updated;
  }

  async list(limit: number): Promise<ShortLink[]> {
    return [...store.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}
