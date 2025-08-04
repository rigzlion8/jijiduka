export default function AddProductPage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Add New Product</h1>
        <form>
          <input
            type="text"
            placeholder="Product Name"
            className="w-full mb-4 p-2 border rounded"
          />
          <input
            type="number"
            placeholder="Price"
            className="w-full mb-4 p-2 border rounded"
          />
          <input
            type="text"
            placeholder="Image URL"
            className="w-full mb-4 p-2 border rounded"
          />
          <textarea
            placeholder="Description"
            className="w-full mb-6 p-2 border rounded"
          />
          <button
            type="submit"
            className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 transition"
          >
            Add Product
          </button>
        </form>
      </div>
    </main>
  );
} 