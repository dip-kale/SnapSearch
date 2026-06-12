export default function ProductCard({ item }) {
  return (
    <div className="bg-white shadow rounded-xl p-4">
      <img src={item.thumbnail} className="rounded-lg mb-2" alt="" />

      <h3 className="font-semibold text-sm">{item.title}</h3>

      <p className="text-green-500 font-bold">{item.price}</p>

      <a
        href={item.link}
        target="_blank"
        rel="noreferrer"
        className="text-blue-500 text-sm"
      >
        View Product
      </a>
    </div>
  );
}