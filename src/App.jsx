
import React, { useEffect, useState } from "react";
import Handlebars from "handlebars";
import "./App.css";

// Register custom Handlebars helper
Handlebars.registerHelper("formatCurrency", function (price) {
  return "$" + Number(price).toFixed(2);
});

// Handlebars product template
const productTemplate = Handlebars.compile(`
  <div class="product-layout">

    <div class="product-image">
      <img src="{{thumbnail}}" alt="{{title}}" />

      <span class="discount-badge">
        -{{discountPercentage}}% OFF
      </span>
    </div>

    <div class="product-details">

      <p class="category">{{category}}</p>

      <h2>{{title}}</h2>

      <p class="rating">
        ⭐ {{rating}} / 5
      </p>

      <div class="price-section">
        <span class="price">
          {{formatCurrency price}}
        </span>

        <span class="old-price">
          {{formatCurrency originalPrice}}
        </span>
      </div>

      <p class="description">
        {{description}}
      </p>

      <p class="stock">
        ● {{availabilityStatus}}
      </p>

      <h3>Product Tags</h3>

      <div class="tags">
        {{#each tags}}
          <span class="tag {{#if @first}}first-tag{{/if}}">
            {{this}}
          </span>
        {{/each}}
      </div>

      <div class="action-buttons">
        <button class="cart-button">
          🛒 Add to Cart
        </button>

        <button class="buy-button">
          Buy Now
        </button>
      </div>

      <p class="shipping">
        🚚 Free shipping on this product
      </p>

    </div>
  </div>
`);

function App() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [message, setMessage] = useState("");

  // Fetch product data from API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      try {
        const response = await fetch(
          "https://dummyjson.com/products/1",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch product data.");
        }

        const data = await response.json();

        // Calculate original price before discount
        data.originalPrice = (
          data.price / (1 - data.discountPercentage / 100)
        ).toFixed(2);

        setProduct(data);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => controller.abort();
  }, []);

  // Handle shopping buttons
  function handleProductAction(event) {
    if (event.target.closest(".cart-button")) {
      setCartCount((count) => count + 1);
      setMessage("Product added to your cart successfully!");
    }

    if (event.target.closest(".buy-button")) {
      setMessage("Your product is ready for checkout!");
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="status-screen">
        <h2>Loading your product...</h2>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="status-screen">
        <h2 className="error">{error}</h2>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="shopping-website">

      {/* Header */}
      <header className="navbar">

        <div className="logo">
          Shop<span>Ease</span>
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search for products..."
          />
          <button>🔍</button>
        </div>

        <div className="cart">
          🛒 Cart ({cartCount})
        </div>

      </header>

      {/* Navigation */}
      <nav className="menu">
        <span>Home</span>
        <span>Products</span>
        <span>New Arrivals</span>
        <span>Offers</span>
        <span>Contact</span>
      </nav>

      {/* Main Content */}
      <main className="main-content">

        <p className="breadcrumb">
          Home / Products / Product Details
        </p>

        <h1>Featured Product</h1>

        {product && (
          <div
            onClick={handleProductAction}
            dangerouslySetInnerHTML={{
              __html: productTemplate(product)
            }}
          />
        )}

        {message && (
          <p className="success-message">
            {message}
          </p>
        )}

        {/* Shopping Benefits */}
        <div className="trust-section">

          <div>
            🚚
            <strong>Free Delivery</strong>
            <p>Fast product delivery</p>
          </div>

          <div>
            🔒
            <strong>Secure Payment</strong>
            <p>Safe shopping experience</p>
          </div>

          <div>
            ↩️
            <strong>Easy Returns</strong>
            <p>Simple return process</p>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer>
        <p>© 2026 ShopEase. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default App;
