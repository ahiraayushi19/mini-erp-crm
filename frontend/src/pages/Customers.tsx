import { useEffect, useState } from "react";
import { authFetch } from "../api";

interface Customer {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
}

function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const fetchCustomers = () => {
    authFetch(`/api/customers`)
      .then((response) => response.json())
      .then((data) => {
        setCustomers(data.customers);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch customers:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      const response = await authFetch(
        `/api/customers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            phone,
            email,
            address,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to create customer");
        return;
      }

      alert("Customer created successfully");

      setName("");
      setPhone("");
      setEmail("");
      setAddress("");

      fetchCustomers();
    } catch (error) {
      console.error(error);
      alert("Could not connect to server");
    }
  };

  return (
    <div>
      <h2>Customers</h2>
      <p>Manage your customers here.</p>

      <form onSubmit={handleSubmit} className="form-card">
        <h3>Add Customer</h3>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <input
          type="text"
          placeholder="Address"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />

        <button type="submit">Add Customer</button>
      </form>

      {loading ? (
        <p>Loading customers...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.name}</td>
                <td>{customer.phone || "-"}</td>
                <td>{customer.email || "-"}</td>
                <td>{customer.address || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Customers;