import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCartStore } from "@/hooks/useCart";
import { useCartAPI } from "@/hooks/useCartAPI";
import type { CartItemWithProduct } from "@/types";

const session = vi.hoisted(() => ({ current: null as null | { user: { id: string } } }));
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: session.current }),
}));

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const item = (productId: string, quantity = 1, price = 10): CartItemWithProduct => ({
  id: `ci-${productId}`,
  productId,
  quantity,
  product: { id: productId, name: `Product ${productId}`, price },
});

function mockFetch(response: { ok?: boolean; body?: unknown } | Error) {
  const fn = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return { ok: response.ok ?? true, json: async () => response.body } as Response;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

beforeEach(() => {
  session.current = { user: { id: "u1" } };
  useCartStore.setState({ items: [], isLoading: false, isOpen: false });
  toast.success.mockClear();
  toast.error.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useCartAPI totals", () => {
  it("sums quantities and prices across items", () => {
    useCartStore.setState({ items: [item("a", 2, 10), item("b", 1, 5.5)] });
    const { result } = renderHook(() => useCartAPI());
    expect(result.current.totalItems).toBe(3);
    expect(result.current.totalPrice).toBeCloseTo(25.5);
  });
});

describe("addToCart", () => {
  it("asks signed-out users to sign in and makes no request", async () => {
    session.current = null;
    const fetchFn = mockFetch({ body: {} });
    const { result } = renderHook(() => useCartAPI());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.addToCart("a");
    });

    expect(ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Please sign in to add items to cart");
  });

  it("adds the item returned by the server", async () => {
    const fetchFn = mockFetch({ body: { success: true, data: item("a", 2) } });
    const { result } = renderHook(() => useCartAPI());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.addToCart("a", 2);
    });

    expect(ok).toBe(true);
    expect(fetchFn).toHaveBeenCalledWith("/api/cart", expect.objectContaining({ method: "POST" }));
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().isLoading).toBe(false);
  });

  it("shows the server's error message when the add is rejected", async () => {
    mockFetch({ body: { success: false, error: "Only 1 left in stock" } });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.addToCart("a", 5);
    });

    expect(toast.error).toHaveBeenCalledWith("Only 1 left in stock");
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("reports a network failure and clears the loading state", async () => {
    mockFetch(new Error("offline"));
    const { result } = renderHook(() => useCartAPI());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.addToCart("a");
    });

    expect(ok).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Network error. Please try again.");
    expect(useCartStore.getState().isLoading).toBe(false);
  });
});

describe("removeFromCart", () => {
  it("removes the item when the server agrees", async () => {
    useCartStore.setState({ items: [item("a"), item("b")] });
    mockFetch({ ok: true });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.removeFromCart("a");
    });

    expect(useCartStore.getState().items.map((i) => i.productId)).toEqual(["b"]);
  });

  it("puts the item back when the server refuses", async () => {
    useCartStore.setState({ items: [item("a"), item("b")] });
    mockFetch({ ok: false });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.removeFromCart("a");
    });

    expect(useCartStore.getState().items.map((i) => i.productId)).toEqual(["a", "b"]);
    expect(toast.error).toHaveBeenCalledWith("Failed to remove item");
  });

  it("puts the item back after a network failure", async () => {
    useCartStore.setState({ items: [item("a")] });
    mockFetch(new Error("offline"));
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.removeFromCart("a");
    });

    expect(useCartStore.getState().items).toHaveLength(1);
  });
});

describe("updateQuantity", () => {
  it("keeps the new quantity when the server accepts it", async () => {
    useCartStore.setState({ items: [item("a", 1)] });
    mockFetch({ ok: true, body: { success: true } });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.updateQuantity("a", 3);
    });

    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it("rolls back to the old quantity when the server rejects it", async () => {
    useCartStore.setState({ items: [item("a", 1)] });
    mockFetch({ ok: false, body: { success: false, error: "Not enough stock" } });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.updateQuantity("a", 99);
    });

    expect(useCartStore.getState().items[0].quantity).toBe(1);
    expect(toast.error).toHaveBeenCalledWith("Not enough stock");
  });
});

describe("syncWithServer", () => {
  it("replaces local items with the server's cart", async () => {
    useCartStore.setState({ items: [item("stale")] });
    mockFetch({ body: { success: true, data: [item("a"), item("b")] } });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.syncWithServer();
    });

    expect(useCartStore.getState().items.map((i) => i.productId)).toEqual(["a", "b"]);
  });

  it("does nothing for signed-out users", async () => {
    session.current = null;
    const fetchFn = mockFetch({ body: {} });
    const { result } = renderHook(() => useCartAPI());

    await act(async () => {
      await result.current.syncWithServer();
    });

    expect(fetchFn).not.toHaveBeenCalled();
  });
});
