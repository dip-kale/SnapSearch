import {
  useState,
  useRef,
} from "react";

import {
  FaMicrophone,
  FaVolumeUp,
} from "react-icons/fa";

export default function AIAssistant({
  isOpen,
  onClose,
}) {

  const [messages, setMessages] = useState([
    {
      role: "ai",
      text:
        "Hey ✨ I'm Stella, your personal AI stylist 💚\n\nUpload outfit photos, ask fashion questions, or let me style your look with real shopping products 👗",
      outfit: [],
    },
  ]);

  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);

  // NEW
  const [voiceEnabled, setVoiceEnabled] =
    useState(false);

  const [selectedImage, setSelectedImage] =
    useState(null);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // ============================================================
  // SPEAK FUNCTION
  // ============================================================

  function speak(text) {

    // ONLY SPEAK IF ENABLED

    if (!voiceEnabled) return;

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(text);

    speech.lang = "en-US";

    window.speechSynthesis.speak(
      speech
    );
  }

  // ============================================================
  // VOICE INPUT
  // ============================================================

  function startVoice() {

    // STOP AI SPEAKING

    window.speechSynthesis.cancel();

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      alert(
        "Voice Recognition not supported in this browser"
      );

      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true })

      .then(() => {

        const recognition =
          new SpeechRecognition();

        recognition.lang = "en-US";

        recognition.continuous = false;

        recognition.interimResults = false;

        recognition.maxAlternatives = 1;

        recognition.start();

        recognition.onresult = (event) => {

          const transcript =
            event.results[0][0].transcript;

          setInput(transcript);
        };

        recognition.onerror = (event) => {

          console.log(
            "VOICE ERROR:",
            event.error
          );

          alert(
            "Voice recognition failed"
          );
        };

        recognition.onend = () => {

          console.log(
            "Voice recognition ended"
          );
        };
      })

      .catch((err) => {

        console.log(err);

        alert(
          "Please allow microphone access"
        );
      });
  }

  // ============================================================
  // SEND MESSAGE
  // ============================================================

  async function sendMessage() {

    // PREVENT MULTIPLE CLICKS

    if (
      (!input.trim() &&
        !selectedImage) ||
      loading
    ) return;

    try {

      setLoading(true);

      // ======================================================
      // USER MESSAGE
      // ======================================================

      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          text:
            input || "📸 Fashion Image",
          image:
            selectedImage
              ? URL.createObjectURL(
                  selectedImage
                )
              : null,
        },
      ]);

      // ======================================================
      // IMAGE + TEXT
      // ======================================================

      if (selectedImage) {

        const formData = new FormData();

        formData.append(
          "file",
          selectedImage
        );

        formData.append(
          "prompt",
          input
        );

        // CLEAR IMAGE IMMEDIATELY
        // FIXES MULTIPLE SEND ISSUE

        const imageToSend =
          selectedImage;

        setSelectedImage(null);

        const response = await fetch(
          "http://127.0.0.1:8000/scan",
          {
            method: "POST",
            body: formData,
          }
        );

        const data =
          await response.json();

        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text:
              data.reply ||
              "✨ Here's your styled outfit 💚",

            outfit:
              data.outfit || [],
          },
        ]);

        speak(
          data.reply ||
          "Here is your styled outfit"
        );
      }

      // ======================================================
      // NORMAL CHAT
      // ======================================================

      else {

        const response = await fetch(
          "http://127.0.0.1:8000/api/chat",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              message: input,
            }),
          }
        );

        const data =
          await response.json();

        let replyText =
          data.reply || "";

        let outfitData =
          data.outfit || [];

        // ====================================================
        // FIX JSON STRING RESPONSE
        // ====================================================

        if (
          typeof replyText ===
            "string" &&
          replyText
            .trim()
            .startsWith("{")
        ) {

          try {

            const parsed =
              JSON.parse(replyText);

            replyText =
              parsed.reply || "";

            outfitData =
              parsed.outfit || [];

          } catch (err) {

            console.log(err);
          }
        }

        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text:
              replyText ||
              "✨ Here's your outfit 💚",

            outfit:
              outfitData,
          },
        ]);

        speak(replyText);
      }

      setInput("");

    } catch (err) {

      console.log(err);

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            "Something went wrong 😢",
          outfit: [],
        },
      ]);

    } finally {

      setLoading(false);
    }
  }

  // ============================================================
  // IMAGE SELECT
  // ============================================================

  function handleImageSelect(e) {

    const file = e.target.files[0];

    if (!file) return;

    setSelectedImage(file);

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text:
          `📸 Selected image: ${file.name}`,
      },
    ]);
  }

  // ============================================================
  // QUICK PROMPTS
  // ============================================================

  const quickPrompts = [
    "Wedding outfit 💍",
    "Style white shirt 🤍",
    "Sneakers for black dress 👟",
    "College outfit 👗",
  ];

  return (

    <>
      {/* BACKDROP */}

      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-40"
      />

      {/* PANEL */}

      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col">

        {/* HEADER */}

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 flex justify-between items-center">

          <div>

            <h2 className="font-bold text-lg">
              Stella AI Stylist ✨
            </h2>

            <p className="text-xs opacity-90">
              Your personal fashion assistant
            </p>

          </div>

          <button
            onClick={onClose}
            className="text-xl"
          >
            ✕
          </button>
        </div>

        {/* QUICK PROMPTS */}

        <div className="flex gap-2 overflow-auto p-3 border-b">

          {quickPrompts.map((prompt, i) => (

            <button
              key={i}
              onClick={() =>
                setInput(prompt)
              }
              className="bg-gray-100 text-xs px-3 py-2 rounded-full whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* CHAT */}

        <div className="flex-1 overflow-y-auto bg-gray-50 p-4">

          {messages.map((msg, i) => (

            <div
              key={i}
              className={
                msg.role === "user"
                  ? "mb-5 text-right"
                  : "mb-5"
              }
            >

              {/* IMAGE */}

              {msg.image && (

                <img
                  src={msg.image}
                  alt=""
                  className="w-40 rounded-xl mb-2 ml-auto"
                />
              )}

              {/* MESSAGE */}

              <div
                className={
                  msg.role === "user"
                    ? "bg-green-500 text-white inline-block px-4 py-3 rounded-2xl max-w-[85%]"
                    : "bg-white shadow inline-block px-4 py-3 rounded-2xl max-w-[85%] whitespace-pre-line"
                }
              >
                {msg.text}
              </div>

              {/* PRODUCTS */}

              {msg.outfit?.map((item, idx) => (

                <div
                  key={idx}
                  className="mt-4"
                >

                  <h3 className="font-bold text-sm mb-2">
                    {item.type} — {item.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-2">

                    {item.products?.map((p, j) => (

                      <div
                        key={j}
                        className="bg-white rounded-xl shadow hover:shadow-lg transition p-2"
                      >

                        <img
                          src={p.thumbnail}
                          alt=""
                          className="w-full h-28 object-cover rounded-lg"
                        />

                        <p className="text-xs font-semibold mt-2 line-clamp-2">
                          {p.title}
                        </p>

                        <div className="flex justify-between items-center mt-2">

                          <p className="text-green-600 font-bold text-sm">
                            {p.price}
                          </p>

                          <FaVolumeUp
                            onClick={() => {
                              speak(p.title);
                            }}
                            className="cursor-pointer"
                          />
                        </div>

                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 block text-center bg-green-500 text-white py-2 rounded-lg text-sm hover:bg-green-600 transition"
                        >
                          View Product
                        </a>

                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}

          {loading && (

            <div className="text-sm text-gray-500">
              ✨ Stella is styling...
            </div>
          )}
        </div>

        {/* INPUT */}

        <div className="border-t bg-white p-3">

          {/* IMAGE PREVIEW */}

          {selectedImage && (

            <div className="mb-3">

              <img
                src={URL.createObjectURL(
                  selectedImage
                )}
                alt=""
                className="w-24 h-24 rounded-xl object-cover"
              />
            </div>
          )}

          <div className="flex gap-2">

            <input
              value={input}
              onChange={(e) =>
                setInput(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
              placeholder="Ask Stella anything..."
              className="flex-1 border rounded-xl px-3 py-2 outline-none"
            />

            {/* VOICE TOGGLE */}

            <button
              onClick={() =>
                setVoiceEnabled(
                  !voiceEnabled
                )
              }
              className={`px-3 rounded-xl text-white ${
                voiceEnabled
                  ? "bg-green-500"
                  : "bg-gray-400"
              }`}
            >
              🔊
            </button>

            {/* MICROPHONE */}

            <button
              type="button"
              onClick={startVoice}
              className="bg-black text-white px-4 rounded-xl"
            >
              <FaMicrophone />
            </button>

            {/* SEND */}

            <button
              onClick={sendMessage}
              disabled={loading}
              className={`px-4 rounded-xl text-white ${
                loading
                  ? "bg-gray-400"
                  : "bg-green-500"
              }`}
            >
              {loading ? "..." : "Send"}
            </button>
          </div>

          {/* UPLOAD */}

          <div className="mt-3">

            <input
              type="file"
              ref={fileInputRef}
              onChange={
                handleImageSelect
              }
              className="hidden"
            />

            <button
              onClick={() =>
                fileInputRef.current.click()
              }
              className="w-full border rounded-xl py-2 hover:bg-gray-50 text-sm"
            >
              📸 Upload Fashion Image
            </button>

          </div>
        </div>
      </div>
    </>
  );
}