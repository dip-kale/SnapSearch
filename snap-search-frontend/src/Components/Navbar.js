import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center px-10 py-4 bg-white shadow">
      <h1
        onClick={() => navigate("/")}
        className="text-xl font-bold text-green-600 cursor-pointer"
      >
        📸 Snap Search Shop
      </h1>

      <div>
        <button
          onClick={() => navigate("/login")}
          className="mr-4"
        >
          Login
        </button>

        <button className="bg-green-500 text-white px-4 py-2 rounded-lg">
          Sign Up
        </button>
      </div>
    </div>
  );
}