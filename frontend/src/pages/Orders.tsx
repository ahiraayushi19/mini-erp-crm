import { useEffect, useState } from "react";
import { authFetch } from "../api";

interface Customer {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock_quantity: number;
}

interface Order {
  id: number;
  customer_id: number;
  customer_name: string;
  total_amount: number;
  created_at: string;
}

function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");

  const fetchData = () => {
    Promise.all([
      authFetch(`/api/orders`).then((response) =>
        response.json()
      ),
      authFetch(`/api/customers`).then((response) =>
        response.json()
      ),
      authFetch(`/api/products`).then((response) =>
        response.json()
      ),
    ])
      .then(([orderData, customerData, productData]) => {
        setOrders(orderData.orders);
        setCustomers(customerData.customers);
        setProducts(productData.products);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch order data:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      const response = await authFetch(
        `/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        body: JSON.stringify({
            customer_id: Number(customerId),
            items: [
                {
                 product_id: Number(productId),
                 quantity: Number(quantity),
                },
            ],
        }),
        }
    );

      const data = await response.json();

      if (!response.ok) {
        console.log("Order API response:", data);
        alert(JSON.stringify(data));
        return;
      }

      alert("Order created successfully");

      setCustomerId("");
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
      <h2>Orders</h2>
      <p>View and manage customer orders.</p>

      <form onSubmit={handleSubmit} className="form-card">
        <h3>Create Order</h3>

        <select
          value={customerId}
          onChange={(event) => setCustomerId(event.target.value)}
          required
        >
          <option value="">Select Customer</option>

          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>

        <select
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          required
        >
          <option value="">Select Product</option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} — Stock: {product.stock_quantity}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          min="1"
          required
        />

        <button type="submit">Create Order</button>
      </form>

      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total Amount</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{order.customer_name}</td>
                <td>₹{order.total_amount}</td>
                <td>
                  {new Date(order.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Orders;