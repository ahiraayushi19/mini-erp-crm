import { useEffect, useState } from "react";
import { authFetch } from "../api";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  created_at: string;
}

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");

  const fetchProducts = () => {
    authFetch(`/api/products`)
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch products:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      const response = await authFetch(
        `/api/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
         body: JSON.stringify({
            name,
            sku,
            description,
            price: Number(price),
            stock_quantity: Number(stockQuantity),
        }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to create product");
        return;
      }

      alert("Product created successfully");

      setName("");
      setSku("");
      setDescription("");
      setPrice("");
      setStockQuantity("");

      fetchProducts();
    } catch (error) {
      console.error(error);
      alert("Could not connect to server");
    }
  };

  return (
    <div>
      <h2>Products</h2>
      <p>Manage your products here.</p>

      <form onSubmit={handleSubmit} className="form-card">
        <h3>Add Product</h3>

        <input
          type="text"
          placeholder="Product name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <input
          type="text"
          placeholder="SKU"
          value={sku}
          onChange={(event) => setSku(event.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          min="0"
          required
        />

        <input
          type="number"
          placeholder="Initial stock quantity"
          value={stockQuantity}
          onChange={(event) => setStockQuantity(event.target.value)}
          min="0"
          required
        />

        <button type="submit">Add Product</button>
      </form>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.description || "-"}</td>
                <td>₹{product.price}</td>
                <td>{product.stock_quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Products;