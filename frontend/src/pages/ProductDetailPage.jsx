import  { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiArrowLeft, 
  FiHeart, 
  FiShare2, 
  FiStar, 
  FiInfo, 
  FiPlus, 
  FiMinus, 
  FiShoppingCart,
  FiCheckCircle
} from 'react-icons/fi';
import { SampleProducts } from '../data/SampleProducts';

const ProductDetailPage = ({ product, onBack, onAddToCart, onSelectCategoryProduct }) => {
  // Fallback to groceries product
  const currentProduct = product || SampleProducts.groceries;

  const [selectedVariant, setSelectedVariant] = useState(
    currentProduct.variants ? currentProduct.variants[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);

  const handleQuantity = (type) => {
    if (type === 'decrease' && quantity > 1) {
      setQuantity(quantity - 1);
    } else if (type === 'increase') {
      setQuantity(quantity + 1);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800 pb-32">
      {/* Sticky Navigation Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 px-4 sm:px-8 py-3.5">
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center text-slate-700 font-bold text-sm hover:text-emerald-800 transition"
          >
            <FiArrowLeft className="mr-2 text-xl" /> Back
          </button>
          
          <h1 className="text-lg sm:text-xl font-black text-emerald-800 tracking-tight">
            DAILY USE KART
          </h1>

          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setIsLiked(!isLiked)}
              className="p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition"
            >
              <FiHeart className={`text-xl ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button className="p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition">
              <FiShare2 className="text-xl" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width Grid Container */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        
        {/* Top Product Showcase Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Image Display Card (Fixed Tailwind Canonical Height Classes) */}
          <div className="relative w-full h-85 sm:h-115 lg:h-125 rounded-3xl overflow-hidden bg-white shadow-sm border border-slate-200/80">
            <img 
              src={currentProduct.image} 
              alt={currentProduct.name}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
            {currentProduct.badge && (
              <span className="absolute top-4 left-4 bg-emerald-900/90 text-white text-xs font-bold px-3.5 py-1.5 rounded-full backdrop-blur-md shadow">
                {currentProduct.badge}
              </span>
            )}
          </div>

          {/* Right Column: Product Meta, Variants & Pricing */}
          <div className="space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                {currentProduct.category}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight mt-2">
                {currentProduct.name}
              </h2>
              
              <div className="flex items-center space-x-3 mt-3 text-xs sm:text-sm font-semibold">
                <span className="flex items-center text-amber-500 font-bold">
                  <FiStar className="fill-amber-400 stroke-none mr-1 text-base" />
                  {currentProduct.rating} ({currentProduct.reviews} reviews)
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-700 font-extrabold flex items-center">
                  <FiCheckCircle className="mr-1" />
                  {currentProduct.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
            </div>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium">
              {currentProduct.description}
            </p>

            {/* Dynamic Variant Selector */}
            {currentProduct.variants && (
              <div className="space-y-2.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  {currentProduct.variantsLabel || 'SELECT OPTION'}
                </label>
                <div className="flex flex-wrap gap-3">
                  {currentProduct.variants.map((variant) => (
                    <button
                      key={variant}
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition ${
                        selectedVariant === variant
                          ? 'bg-emerald-100/80 border-emerald-600 text-emerald-950 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price & Stepper */}
            <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">
                  Current Price
                </span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl sm:text-4xl font-black text-emerald-900">
                    ${(currentProduct.price * quantity).toFixed(2)}
                  </span>
                  {currentProduct.originalPrice && (
                    <span className="text-sm sm:text-base text-slate-400 line-through font-semibold">
                      ${(currentProduct.originalPrice * quantity).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              {/* Stepper */}
              <div className="flex items-center bg-slate-200/60 rounded-full px-4 py-2 space-x-4 border border-slate-200">
                <button 
                  onClick={() => handleQuantity('decrease')}
                  className="p-1 rounded-full text-slate-700 hover:bg-white transition"
                >
                  <FiMinus className="text-base" />
                </button>
                <span className="font-black text-base text-slate-900 w-5 text-center">
                  {quantity}
                </span>
                <button 
                  onClick={() => handleQuantity('increase')}
                  className="p-1 rounded-full text-slate-700 hover:bg-white transition"
                >
                  <FiPlus className="text-base" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Specifications / Nutrition */}
        {currentProduct.specs && (
          <div className="bg-slate-100/80 p-5 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {currentProduct.specsLabel || 'PRODUCT SPECIFICATIONS'}
              </span>
              <FiInfo className="text-slate-400 text-base" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center divide-x-0 sm:divide-x divide-slate-200">
              {currentProduct.specs.map((item, idx) => (
                <div key={idx} className="p-2 bg-white sm:bg-transparent rounded-xl sm:rounded-none">
                  <div className="text-lg sm:text-xl font-black text-slate-900">
                    {item.value}
                  </div>
                  <div className="text-xs font-semibold text-slate-400 mt-0.5">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Seller Info Card */}
        {currentProduct.seller && (
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <img 
                src={currentProduct.seller.avatar} 
                alt={currentProduct.seller.name}
                className="w-14 h-14 rounded-full object-cover border border-slate-100"
              />
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {currentProduct.seller.name}
                </h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {currentProduct.seller.meta}
                </p>
              </div>
            </div>
            <button className="px-4 py-2 rounded-2xl border border-emerald-800 text-emerald-800 text-xs font-bold hover:bg-emerald-50 transition">
              Visit Shop
            </button>
          </div>
        )}

        {/* Category Switcher Tabs */}
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
            PREVIEW OTHER PRODUCT TYPES
          </h3>
          <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
            {Object.keys(SampleProducts).map((catKey) => (
              <button
                key={catKey}
                onClick={() => onSelectCategoryProduct && onSelectCategoryProduct(SampleProducts[catKey])}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase shrink-0 transition ${
                  currentProduct.category.toLowerCase().includes(catKey.toLowerCase())
                    ? 'bg-emerald-800 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {catKey}
              </button>
            ))}
          </div>
        </div>

        {/* Related Products */}
        {currentProduct.relatedProducts && (
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Often bought with
              </h3>
              <button className="text-xs font-bold text-emerald-800 hover:underline">
                See all &rarr;
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {currentProduct.relatedProducts.map((rel) => (
                <div key={rel.id} className="bg-white rounded-3xl border border-slate-200/80 p-3 relative shadow-sm hover:shadow-md transition">
                  <div className="relative h-36 sm:h-44 w-full rounded-2xl overflow-hidden bg-slate-100">
                    <img 
                      src={rel.image} 
                      alt={rel.name} 
                      className="w-full h-full object-cover"
                    />
                    <button 
                      onClick={() => onAddToCart && onAddToCart(rel)}
                      className="absolute bottom-2 right-2 bg-amber-700 hover:bg-amber-800 text-white p-2.5 rounded-full shadow transition"
                    >
                      <FiPlus className="text-base" />
                    </button>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 mt-2.5 truncate">
                    {rel.name}
                  </h4>
                  <p className="text-xs sm:text-sm font-black text-emerald-900 mt-0.5">
                    ${rel.price.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Sticky Bottom Add To Cart Button */}
      <div className="fixed bottom-14 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-slate-200 z-40">
        <div className="w-full max-w-7xl mx-auto">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => onAddToCart && onAddToCart({ ...currentProduct, quantity, selectedVariant })}
            className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-4 rounded-2xl shadow-xl flex items-center justify-center space-x-2 transition text-base"
          >
            <FiShoppingCart className="text-xl" />
            <span>Add to Cart • ${(currentProduct.price * quantity).toFixed(2)}</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;