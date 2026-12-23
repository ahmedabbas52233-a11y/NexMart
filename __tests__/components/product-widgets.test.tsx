import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ProductGallery } from "@/components/product/product-gallery";
import { AddToCartButton } from "@/components/product/add-to-cart-button";

const addToCart = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/useCartAPI", () => ({ useCartAPI: () => ({ addToCart }) }));

describe("ProductGallery", () => {
  const images = ["https://images.pexels.com/photos/1/a.jpeg", "https://images.pexels.com/photos/2/b.jpeg"];

  it("switches the main image when a thumbnail is chosen", () => {
    render(<ProductGallery images={images} name="Mug" discount={null} inStock />);
    const second = screen.getByRole("button", { name: "View image 2 of Mug" });
    expect(second).toHaveAttribute("aria-current", "false");
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-current", "true");
  });

  it("shows the discount and an out-of-stock notice", () => {
    render(<ProductGallery images={images} name="Mug" discount={25} inStock={false} />);
    expect(screen.getByText("25% off")).toBeInTheDocument();
    expect(screen.getByText("Out of Stock")).toBeInTheDocument();
  });

  it("falls back to a placeholder and hides thumbnails with no images", () => {
    render(<ProductGallery images={[]} name="Mug" discount={null} inStock />);
    expect(screen.getByAltText("Mug")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("AddToCartButton", () => {
  beforeEach(() => {
    addToCart.mockReset();
  });

  it("confirms the add, then resets after two seconds", async () => {
    vi.useFakeTimers();
    addToCart.mockResolvedValue(true);
    render(<AddToCartButton productId="p1" />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    });
    expect(addToCart).toHaveBeenCalledWith("p1", 1);
    expect(screen.getByRole("button", { name: /added/i })).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("button", { name: /add to cart/i })).toBeEnabled();
    vi.useRealTimers();
  });

  it("stays on Add to Cart when the add fails", async () => {
    addToCart.mockResolvedValue(false);
    render(<AddToCartButton productId="p1" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    });
    expect(screen.getByRole("button", { name: /add to cart/i })).toBeInTheDocument();
  });

  it("does nothing when disabled", () => {
    render(<AddToCartButton productId="p1" disabled />);
    fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(addToCart).not.toHaveBeenCalled();
  });
});
