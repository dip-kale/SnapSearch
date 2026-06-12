import { useState } from "react";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "../firebase";

import { useNavigate } from "react-router-dom";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [isSignup, setIsSignup] = useState(false);

  async function handleAuth() {

    try {

      if (isSignup) {

        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        alert("Signup Successful ✨");

      } else {

        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        alert("Login Successful ✨");
      }

      navigate("/");

    } catch (err) {

      alert(err.message);
    }
  }

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-10 rounded-3xl shadow-xl w-[400px]">

        <h1 className="text-4xl font-bold mb-8 text-center">

          {isSignup
            ? "Create Account ✨"
            : "Welcome Back 💚"}

        </h1>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="w-full border p-4 rounded-xl mb-4"
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="w-full border p-4 rounded-xl mb-6"
        />

        <button
          onClick={handleAuth}
          className="w-full bg-green-500 text-white py-4 rounded-xl font-bold"
        >

          {isSignup
            ? "Sign Up"
            : "Login"}

        </button>

        <p className="text-center mt-5">

          {isSignup
            ? "Already have account?"
            : "New user?"}

          <span
            onClick={() =>
              setIsSignup(!isSignup)
            }
            className="text-green-500 font-bold ml-2 cursor-pointer"
          >
            {isSignup
              ? "Login"
              : "Sign Up"}
          </span>
        </p>

      </div>
    </div>
  );
}