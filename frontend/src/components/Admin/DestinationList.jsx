import React, { useEffect, useState } from "react";
import { destinationsApi } from "../../api/api";
import LoadingSpinner from "../../components/UI/LoadingSpinner";

const DestinationList = () => {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      const res = await destinationsApi.getAll();
      setDestinations(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => fetchDestinations(), []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await destinationsApi.delete(id);
    fetchDestinations();
  };

  return (
    <div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th>Name</th>
              <th>Region</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {destinations.map((d) => (
              <tr key={d._id}>
                <td>{d.name}</td>
                <td>{d.region}</td>
                <td>{d.price} ETB</td>
                <td>
                  <button onClick={() => alert("Edit page coming soon")} className="mr-2">Edit</button>
                  <button onClick={() => handleDelete(d._id)} className="text-danger-500">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DestinationList;
