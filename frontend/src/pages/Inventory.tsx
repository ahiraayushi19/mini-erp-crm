import { useEffect, useState } from "react";
import { authFetch } from "../api";

interface Product {
  id: number;
  name: string;
  stock_quantity: number;
}

interface InventoryTransaction {
  id: number;
  product_id: number;
  product_name: string;
  transaction_type: string;
  quantity: number;
  created_at: string;
}

function Inventory() {
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");

  const fetchData = () => {
    Promise.all([
      authFetch(`/api/inventory/history`).then((response) =>
        response.json()
      ),
      authFetch(`/api/products`).then((response) =>
        response.json()
      ),
    ])
      .then(([inventoryData, productData]) => {
        setTransactions(inventoryData.transactions);
        setProducts(productData.products);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch inventory data:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStock = async (type: "stock-in" | "stock-out") => {
    if (!productId || !quantity) {
      alert("Please select a product and enter quantity");
      return;
    }

    try {
      const response = await authFetch(
        `/api/inventory/${type}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product_id: Number(productId),
            quantity: Number(quantity),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Inventory operation failed");
        return;
      }

      alert(data.message);

      setProductId("");
      setQuantity("");

      fetchData();
    } catch (error) {
      console.error(error);
      alert("Could not connect to server");
    }
  };

  return (
    <div>
      <h2>Inventory</h2>
      <p>Manage stock and view stock movement history.</p>

      <div className="form-card">
        <h3>Stock Management</h3>

        <select
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
        >
          <option value="">Select Product</option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} — Current Stock: {product.stock_quantity}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          min="1"
        />

        <div>
          <button
            type="button"
            onClick={() => handleStock("stock-in")}
          >
            Add Stock
          </button>

          <button
            type="button"
            onClick={() => handleStock("stock-out")}
          >
            Remove Stock
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading inventory...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Type</th>
              <th>Quantity</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{transaction.id}</td>
                <td>{transaction.product_name}</td>
                <td>{transaction.transaction_type}</td>
                <td>{transaction.quantity}</td>
                <td>
                  {new Date(transaction.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Inventory;