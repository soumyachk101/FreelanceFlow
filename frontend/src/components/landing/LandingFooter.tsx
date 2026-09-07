export function LandingFooter() {
 return (
 <footer className="border-t border-gray-200 bg-gray-50 py-12 dark:border-gray-800 dark:bg-gray-900">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
 <div>
 <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Product</h4>
 <ul className="mt-4 space-y-2">
 <li><Link href="#features" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Features</Link></li>
 <li><Link href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Pricing</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Changelog</Link></li>
 </ul>
 </div>
 <div>
 <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Company</h4>
 <ul className="mt-4 space-y-2">
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">About</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Blog</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Careers</Link></li>
 </ul>
 </div>
 <div>
 <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Support</h4>
 <ul className="mt-4 space-y-2">
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Help Center</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Contact</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Privacy</Link></li>
 </ul>
 </div>
 <div>
 <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Legal</h4>
 <ul className="mt-4 space-y-2">
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Terms</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Privacy</Link></li>
 <li><Link href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Cookies</Link></li>
 </ul>
 </div>
 </div>
 <div className="mt-12 border-t border-gray-200 pt-8 text-center dark:border-gray-800">
 <p className="text-sm text-gray-500 dark:text-gray-400"> FreelanceFlow. All rights reserved.</p>
 </div>
 </div>
 </footer>
 );
}
