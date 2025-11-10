import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../../assets/styles/EstablishmentDashboard.css"

const EstablishmentDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/orders");
      setOrders(res.data.sort((a, b) => new Date(b.received_on) - new Date(a.received_on)));
    } catch (error) {
      toast.error("Failed to fetch order letters");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-3">
      <h4 className="mb-3">📋 Establishment Department Dashboard</h4>

      <div className="mb-3 text-end">
        <Link to="/establishment/issue-order" className="btn btn-primary">
          ➕ Issue New Order Letter
        </Link>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Issued On</th>
                <th>Updated On</th>
                <th>Attachment</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center">No orders found</td></tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.purpose}</td>
                    <td><span className={`badge bg-${order.status === "Pending" ? "warning text-dark" : "success"}`}>{order.status}</span></td>
                    <td>{order.received_on}</td>
                    <td>{order.updated_on || '-'}</td>
                    <td>
                      {order.file ? (
                        <a href={`/uploads/${order.file}`} target="_blank" rel="noopener noreferrer">📎 View</a>
                      ) : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EstablishmentDashboard;
