import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useWishlist } from "@/hooks/useWishlist";

const session = vi.hoisted(() => ({ current: null as null | { user: { id: string } } }));
vi.mock("next-auth/react", () => ({ useSession: () => ({ data: session.current }) }));

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

type Reply = { ok?: boolean; body?: unknown } | Error;

/** Queue one reply per fetch call; the first one answers the initial load. */
function mockFetch(...replies: Reply[]) {
  const fn = vi.fn(async () => {
    const r = replies.shift() ?? { body: { success: true, data: [] } };
    if (r instanceof Error) throw r;
    return { ok: r.ok ?? true, json: async () => r.body } as Response;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

const saved = (...ids: string[]) => ({ body: { success: true, data: ids.map((productId) => ({ productId })) } });

beforeEach(() => {
  session.current = { user: { id: "u1" } };
  toast.success.mockClear();
  toast.error.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

describe("useWishlist", () => {
  it("loads saved product ids for a signed-in user", async () => {
    mockFetch(saved("a", "b"));
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.isSaved("a")).toBe(true));
    expect(result.current.isSaved("b")).toBe(true);
    expect(result.current.isSaved("c")).toBe(false);
  });

  it("does not call the API for a signed-out user and asks them to sign in", async () => {
    session.current = null;
    const fetchFn = mockFetch();
    const { result } = renderHook(() => useWishlist());

    await act(async () => {
      await result.current.toggle("a");
    });

    expect(fetchFn).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Please sign in to save items to your wishlist");
  });

  it("saves an unsaved product with a POST", async () => {
    const fetchFn = mockFetch(saved(), { body: { success: true } });
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(fetchFn).toHaveBeenCalledTimes(1));

    await act(async () => {
      await result.current.toggle("a");
    });

    expect(fetchFn).toHaveBeenLastCalledWith("/api/wishlist", expect.objectContaining({ method: "POST" }));
    expect(result.current.isSaved("a")).toBe(true);
    expect(toast.success).toHaveBeenCalledWith("Added to wishlist");
  });

  it("removes a saved product with a DELETE", async () => {
    const fetchFn = mockFetch(saved("a"), { body: { success: true } });
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.isSaved("a")).toBe(true));

    await act(async () => {
      await result.current.toggle("a");
    });

    expect(fetchFn).toHaveBeenLastCalledWith("/api/wishlist?productId=a", expect.objectContaining({ method: "DELETE" }));
    expect(result.current.isSaved("a")).toBe(false);
    expect(toast.success).toHaveBeenCalledWith("Removed from wishlist");
  });

  it("undoes the optimistic change when the server rejects it", async () => {
    mockFetch(saved(), { ok: false, body: { success: false, error: "Product not found" } });
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.count).toBe(0));

    await act(async () => {
      await result.current.toggle("missing");
    });

    expect(result.current.isSaved("missing")).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Product not found");
  });

  it("undoes the optimistic removal after a network failure", async () => {
    mockFetch(saved("a"), new Error("offline"));
    const { result } = renderHook(() => useWishlist());
    await waitFor(() => expect(result.current.isSaved("a")).toBe(true));

    await act(async () => {
      await result.current.toggle("a");
    });

    expect(result.current.isSaved("a")).toBe(true);
    expect(toast.error).toHaveBeenCalledWith("offline");
  });
});
