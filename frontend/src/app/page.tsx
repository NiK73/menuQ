import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold text-gray-900">
            QR Menu Platform
          </h1>
          <p className="text-xl text-gray-600">
            Multi-tenant digital menu system for modern restaurants
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <Link
            href="/menu/demo"
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-500"
          >
            <h2 className="text-2xl font-semibold mb-2">View Demo Menu</h2>
            <p className="text-gray-600">
              Experience the customer view of a digital menu
            </p>
          </Link>

          <Link
            href="/login"
            className="p-6 bg-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-shadow hover:bg-blue-700"
          >
            <h2 className="text-2xl font-semibold mb-2">Admin Login</h2>
            <p className="text-blue-100">
              Manage your restaurant's menu and orders
            </p>
          </Link>
        </div>

        <div className="mt-12 p-6 bg-white rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Features</h3>
          <ul className="grid grid-cols-2 gap-4 text-left text-gray-700">
            <li>✓ Multi-tenant architecture</li>
            <li>✓ QR code generation</li>
            <li>✓ Real-time order tracking</li>
            <li>✓ Custom theming</li>
            <li>✓ PWA support</li>
            <li>✓ Responsive design</li>
          </ul>
        </div>
      </div>
    </main>
  );
}

