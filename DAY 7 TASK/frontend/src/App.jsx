
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/api/users";

function App() {

  // User Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    role: "student",
  });

  const [image, setImage] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Local Storage State
  const [savedName, setSavedName] = useState("");
  const [savedAge, setSavedAge] = useState("");

  // Fetch All Users
  const fetchUsers = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();

      setUsers(
        Array.isArray(data) ? data : data.users || []
      );

    } catch (error) {
      console.error("Fetch Error:", error);
    }
  };

  // Load Users and Local Storage Data
  useEffect(() => {

    fetchUsers();

    try {
      const storedData = localStorage.getItem("userProfile");

      if (storedData) {
        const profile = JSON.parse(storedData);

        setSavedName(profile.name || "");
        setSavedAge(String(profile.age || ""));
      }
    } catch (error) {
      console.error("Local Storage Error:", error);
    }

  }, []);

  // Handle Form Input
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  // Save Name and Age in Local Storage
  const handleSaveLocal = () => {

    if (!formData.name.trim() || !formData.age) {
      alert("Please enter Name and Age!");
      return;
    }

    const profile = {
      name: formData.name.trim(),
      age: formData.age,
    };

    localStorage.setItem(
      "userProfile",
      JSON.stringify(profile)
    );

    setSavedName(profile.name);
    setSavedAge(profile.age);

    alert("Data saved successfully!");

  };

  // Get Name and Age from Local Storage
  const handleGetLocal = () => {

    const storedData = localStorage.getItem("userProfile");

    if (!storedData) {
      alert("No local data found!");
      return;
    }

    try {

      const profile = JSON.parse(storedData);

      setSavedName(profile.name || "");
      setSavedAge(String(profile.age || ""));

      alert("Data retrieved successfully!");

    } catch (error) {

      console.error("Get Local Storage Error:", error);
      alert("Unable to read saved data!");

    }

  };

  // Create User
  const handleSubmit = async (e) => {

    e.preventDefault();
    setLoading(true);

    try {

      const data = new FormData();

      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("age", formData.age);
      data.append("role", formData.role);

      if (image) {
        data.append("image", image);
      }

      const response = await fetch(API_URL, {
        method: "POST",
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "Failed to create user");
        return;
      }

      alert("User created successfully!");

      setFormData({
        name: "",
        email: "",
        age: "",
        role: "student",
      });

      setImage(null);

      e.target.reset();

      fetchUsers();

    } catch (error) {

      console.error("Create Error:", error);
      alert("Server connection failed");

    } finally {

      setLoading(false);

    }

  };

  // Delete User
  const handleDelete = async (id) => {

    try {

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete user");
        return;
      }

      alert("User deleted successfully!");

      fetchUsers();

    } catch (error) {

      console.error("Delete Error:", error);
      alert("Something went wrong");

    }

  };

  return (

    <div className="app">

      <h1>User Management System</h1>

      <p className="subtitle">
        Create and manage users
      </p>

      <div className="container">

        {/* Add User Form */}
        <div className="form-section">

          <h2>Add New User</h2>

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Age</label>

            <input
              type="number"
              name="age"
              placeholder="Enter age"
              value={formData.age}
              onChange={handleChange}
              required
            />

            <label>Role</label>

            <input
              type="text"
              name="role"
              value={formData.role}
              readOnly
            />

            <label>Profile Image</label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0] || null)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create User"}
            </button>

          </form>

          {/* Local Storage */}
          <hr />

          <h2>Local Storage</h2>

          <button
            type="button"
            onClick={handleSaveLocal}
            disabled={!formData.name.trim() || !formData.age}
          >
            Save Name & Age
          </button>

          <button
            type="button"
            onClick={handleGetLocal}
          >
            Get Name & Age
          </button>

          {/* Display Local Storage Data */}
          <div className="local-data">

            <h3>Local Storage Data</h3>

            <p>
              Name: {savedName || "No data"}
            </p>

            <p>
              Age: {savedAge || "No data"}
            </p>

          </div>

        </div>

        {/* All Users */}
        <div className="users-section">

          <h2>All Users ({users.length})</h2>

          {users.length === 0 ? (

            <p>No users found.</p>

          ) : (

            users.map((user) => (

              <div
                className="user-card"
                key={user._id || user.user_id}
              >

                <div>

                  {user.imageUrl && (

                    <img
                      src={user.imageUrl}
                      alt={`${user.name} profile`}
                      className="profile-image"
                    />

                  )}

                  <h3>{user.name}</h3>

                  <p>{user.email}</p>

                  <p>Age: {user.age}</p>

                  <p>Role: {user.role}</p>

                </div>

                <button
                  className="delete-btn"
                  onClick={() =>
                    handleDelete(user._id || user.user_id)
                  }
                >
                  Delete
                </button>

              </div>

            ))

          )}

        </div>

      </div>

    </div>

  );

}

export default App;
