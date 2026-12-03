
import { useState, useEffect } from "react";
import API from "./api";
import "./App.css";

function App() {

  // LOGIN DETAILS
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // NEW USER DETAILS
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
  });

  // PROFILE IMAGE
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  // STATES
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);

  // CHECK LOGIN STATUS
  const checkLogin = async () => {
    try {
      await API.get("/auth/me");

      setIsLoggedIn(true);
      await fetchUsers();

    } catch (error) {
      setIsLoggedIn(false);

    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);

  // LOGIN INPUT CHANGE
  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  // REGISTER INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // PROFILE IMAGE CHANGE
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image!");
      e.target.value = "";
      return;
    }

    setProfileImage(file);

    setPreviewImage(URL.createObjectURL(file));
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoginLoading(true);
    setMessage("");

    try {
      const response = await API.post(
        "/auth/login",
        loginData
      );

      setIsLoggedIn(true);

      setMessage(
        response.data.message || "Login successful!"
      );

      setLoginData({
        email: "",
        password: "",
      });

      await fetchUsers();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Login failed. Check your details."
      );

    } finally {
      setLoginLoading(false);
    }
  };

  // FETCH ALL USERS
  const fetchUsers = async () => {
    try {
      const response = await API.get("/users");

      const data = response.data;

      setUsers(
        Array.isArray(data)
          ? data
          : data.users || []
      );

    } catch (error) {
      console.error(
        "Fetch users error:",
        error.response?.data || error.message
      );
    }
  };

  // REGISTER NEW USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      // CREATE FORMDATA
      const data = new FormData();

      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("age", formData.age);

      if (profileImage) {
        data.append("profileImage", profileImage);
      }

      // SEND TO BACKEND
      const response = await API.post(
        "/users",
        data
      );

      alert(
        response.data.message ||
        "User created successfully!"
      );

      // CLEAR FORM
      setFormData({
        name: "",
        email: "",
        age: "",
      });

      setProfileImage(null);
      setPreviewImage("");

      const fileInput = document.getElementById(
        "profileImage"
      );

      if (fileInput) {
        fileInput.value = "";
      }

      // REFRESH USERS
      await fetchUsers();

    } catch (error) {
      console.error(
        "Registration error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        "Failed to create user"
      );

    } finally {
      setLoading(false);
    }
  };

  // DELETE USER
  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      const response = await API.delete(
        `/users/${id}`
      );

      alert(
        response.data.message ||
        "User deleted successfully!"
      );

      await fetchUsers();

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to delete user"
      );
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");

      setIsLoggedIn(false);
      setUsers([]);
      setMessage("");

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Logout failed"
      );
    }
  };

  // LOADING SCREEN
  if (checkingAuth) {
    return (
      <div className="loading-screen">
        <p>Checking login...</p>
      </div>
    );
  }

  // LOGIN PAGE
  if (!isLoggedIn) {
    return (
      <div className="login-page">

        <div className="login-container">

          <h1>User Login</h1>

          <p className="login-subtitle">
            Welcome back! Please login to continue.
          </p>

          <form onSubmit={handleLogin}>

            <label>Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={loginData.email}
              onChange={handleLoginChange}
              required
            />

            <label>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={loginData.password}
              onChange={handleLoginChange}
              required
            />

            <button
              type="submit"
              disabled={loginLoading}
            >
              {loginLoading
                ? "Logging in..."
                : "Login"}
            </button>

          </form>

          {message && (
            <p className="message">
              {message}
            </p>
          )}

        </div>

      </div>
    );
  }

  // USER MANAGEMENT DASHBOARD
  return (
    <div className="dashboard">

      {/* HEADER */}
      <header className="header">

        <div className="header-content">

          <h1>User Management System</h1>

          <p>
            Create and manage users
          </p>

        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>

      {/* MAIN CONTENT */}
      <main className="container">

        {/* ADD NEW USER */}
        <section className="form-section">

          <h2>Add New User</h2>

          <p className="section-description">
            Enter the details to create a new user.
          </p>

          <form onSubmit={handleSubmit}>

            {/* NAME */}
            <label>Full Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            {/* EMAIL */}
            <label>Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            {/* AGE */}
            <label>Age</label>

            <input
              type="number"
              name="age"
              placeholder="Enter your age"
              value={formData.age}
              onChange={handleChange}
              min="1"
              max="120"
              required
            />

            {/* PROFILE IMAGE */}
            <label>Profile Image</label>

            <input
              type="file"
              id="profileImage"
              name="profileImage"
              accept="image/*"
              onChange={handleImageChange}
            />

            {/* IMAGE PREVIEW */}
            {previewImage && (
              <div className="image-preview">

                <p>Image Preview</p>

                <img
                  src={previewImage}
                  alt="Profile Preview"
                />

              </div>
            )}

            {/* CREATE BUTTON */}
            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating User..."
                : "Create User"}
            </button>

          </form>

        </section>

        {/* ALL USERS */}
        <section className="users-section">

          <div className="users-header">

            <div>

              <h2>
                All Users ({users.length})
              </h2>

              <p className="section-description">
                Manage your registered users.
              </p>

            </div>

            <button
              className="refresh-btn"
              type="button"
              onClick={fetchUsers}
            >
              Refresh
            </button>

          </div>

          {/* EMPTY STATE */}
          {users.length === 0 ? (

            <div className="empty-state">

              <p>No users found.</p>

              <span>
                Add a new user to get started.
              </span>

            </div>

          ) : (

            <div className="user-list">

              {users.map((user) => (

                <div
                  className="user-card"
                  key={user._id || user.id}
                >

                  <div className="user-info">

                    {/* PROFILE IMAGE */}
                    {user.profileImage ? (

                      <img
                        className="user-avatar"
                        src={user.profileImage}
                        alt={user.name}
                      />

                    ) : (

                      <div className="user-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                    )}

                    <div>

                      <h3>{user.name}</h3>

                      <p>{user.email}</p>

                      <span>
                        Age: {user.age ?? "Not available"}
                      </span>

                    </div>

                  </div>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDelete(user._id || user.id)
                    }
                  >
                    Delete
                  </button>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default App;
