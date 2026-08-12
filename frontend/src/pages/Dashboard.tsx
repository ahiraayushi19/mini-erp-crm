import { useEffect, useState } from "react";
import { authFetch } from "../api";

function Dashboard() {
  const [customerCount, setCustomerCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [totalStock, setTotalStock] = useState(0);

  useEffect(() => {
    authFetch(`/api/customers`)
      .then((response) => response.json())
      .then((data) => {
        setCustomerCount(data.customers.length);
      });

    authFetch(`/api/products`)
      .then((response) => response.json())
      .then((data) => {
        setProductCount(data.products.length);

        const stock = data.products.reduce(
          (total: number, product: any) =>
            total + Number(product.stock_quantity),
          0
        );

        setTotalStock(stock);
      });

    authFetch(`/api/orders`)
      .then((response) => response.json())
      .then((data) => {
        setOrderCount(data.orders.length);
      });
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to Mini ERP / CRM</p>

      <section className="dashboard">
        <div className="card">
          <h3>Customers</h3>
          <p>{customerCount}</p>
        </div>

        <div className="card">
          <h3>Products</h3>
          <p>{productCount}</p>
        </div>

        <div className="card">
          <h3>Total Stock</h3>
          <p>{totalStock}</p>
        </div>

        <div className="card">
          <h3>Orders</h3>
          <p>{orderCount}</p>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;