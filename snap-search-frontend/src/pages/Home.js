import { useRef, useState, useEffect } from "react";

import axios from "axios";

import AIAssistant from "../Components/AIAssistant";

import {
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

export default function Home() {

  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const [image, setImage] = useState("");

  const [similarProducts, setSimilarProducts] = useState([]);

  const [loading, setLoading] = useState(false);

  const [detectedItem, setDetectedItem] = useState("");

  const [aiOpen, setAiOpen] = useState(false);

  const [wishlist, setWishlist] = useState([]);

  // ============================================================
  // LOAD WISHLIST
  // ============================================================

  useEffect(() => {

    const saved =
      JSON.parse(
        localStorage.getItem("wishlist")
      ) || [];

    setWishlist(saved);

  }, []);

  // ============================================================
  // SAVE WISHLIST
  // ============================================================

  useEffect(() => {

    localStorage.setItem(
      "wishlist",
      JSON.stringify(wishlist)
    );

  }, [wishlist]);

  // ============================================================
  // ADD TO WISHLIST
  // ============================================================

  function toggleWishlist(product) {

    const exists =
      wishlist.find(
        (p) => p.link === product.link
      );

    if (exists) {

      setWishlist(
        wishlist.filter(
          (p) => p.link !== product.link
        )
      );

    } else {

      setWishlist([
        ...wishlist,
        product,
      ]);
    }
  }

  // ============================================================
  // OPEN FILE PICKER
  // ============================================================

  function handleSnapClick() {
    fileInputRef.current.click();
  }

  // ============================================================
  // IMAGE SEARCH
  // ============================================================

  async function handleFileChange(e) {

    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("file", file);

    try {

      setLoading(true);

      const res = await axios.post(
        "http://127.0.0.1:8000/search-fashion",
        formData
      );

      setImage(
        res.data.uploaded_image || ""
      );

      setSimilarProducts(
        res.data.products || []
      );

      setDetectedItem(
        res.data.detected_item || ""
      );

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);
    }
  }

  return (

    <div className="bg-gray-50 min-h-screen">

      {/* NAVBAR */}

      <div className="bg-white shadow-sm px-10 py-5 flex justify-between items-center">

        <h1 className="text-3xl font-bold">

          <span className="text-green-500">
            📸 Snap
          </span>{" "}

          <span className="text-pink-500">
            Search
          </span>{" "}

          Shop

        </h1>

        <div className="flex items-center gap-4">

          <button
            onClick={() =>
              navigate("/login")
            }
            className="font-semibold"
          >
            Login
          </button>

          <div className="relative">

            <FaHeart className="text-3xl text-pink-500" />

            <span className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full text-xs px-2">

              {wishlist.length}

            </span>
          </div>
        </div>
      </div>

      {/* HERO */}

      <div className="flex items-center justify-between px-16 py-20">

        <div className="w-1/2">

          <div className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-5">
            AI-Powered Fashion Discovery
          </div>

          <h1 className="text-7xl font-bold leading-tight">

            Find Your Perfect Style
            <br />

            with{" "}

            <span className="text-green-500">
              One
            </span>{" "}

            <span className="text-pink-500">
              Snap
            </span>

          </h1>

          <p className="text-gray-500 mt-8 text-xl leading-relaxed">

            Upload any fashion photo and discover identical or visually similar items instantly.

          </p>

          <div className="flex gap-4 mt-10">

            <button
              onClick={handleSnapClick}
              className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg"
            >
              📸 Start Searching
            </button>

            <button
              onClick={() => setAiOpen(true)}
              className="border px-8 py-4 rounded-2xl text-lg font-semibold bg-white shadow"
            >
              ✨ AI Stylist
            </button>
          </div>
        </div>

        <div className="w-1/2 flex justify-end">

          <img
            src="/image.png"
            alt=""
            className="w-[650px] rounded-3xl shadow-2xl"
          />
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {loading && (

        <div className="text-center text-2xl font-semibold py-10">
          Searching fashion products ✨
        </div>
      )}

      {/* DETECTED */}

      {image && (

        <div className="flex flex-col items-center py-10">

          <img
            src={image}
            alt=""
            className="w-72 rounded-2xl shadow-xl"
          />

          <h2 className="text-3xl font-bold mt-6">
            Detected: {detectedItem}
          </h2>
        </div>
      )}

      {/* PRODUCTS */}

      {similarProducts.length > 0 && (

        <div className="px-10 py-10">

          <h2 className="text-5xl font-bold mb-10">
            Similar Products ✨
          </h2>

          <div className="grid grid-cols-3 gap-8">

            {similarProducts.map((item, i) => {

              const liked =
                wishlist.find(
                  (p) => p.link === item.link
                );

              return (

                <div
                  key={i}
                  className="bg-white rounded-3xl shadow-xl overflow-hidden relative"
                >

                  <button
                    onClick={() =>
                      toggleWishlist(item)
                    }
                    className="absolute top-4 right-4 text-2xl z-10"
                  >

                    {liked ? (
                      <FaHeart className="text-pink-500" />
                    ) : (
                      <FaRegHeart />
                    )}

                  </button>

                  <img
                    src={item.thumbnail}
                    alt=""
                    className="h-96 w-full object-cover"
                  />

                  <div className="p-5">

                    <p className="font-semibold text-sm line-clamp-2">
                      {item.title}
                    </p>

                    <p className="text-green-500 font-bold mt-3 text-2xl">
                      {item.price}
                    </p>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block bg-black text-white px-5 py-3 rounded-xl"
                    >
                      View Product
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI BUTTON */}

      <button
        onClick={() => setAiOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-full shadow-2xl text-lg font-semibold z-50"
      >
        ✨ Ask Stella
      </button>

      <AIAssistant
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
      />

    </div>
  );
} 