import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Calculator } from "lucide-react";
import { logout } from "../../../Auth/authSlice";
import { toast } from "react-toastify";
import ProfileImage from "../../../Auth/assets/profile-picture.jpg"
import BillingCalculatorModal from "../../../Features/Billing/Components/BillingCalculator/BillingCalculatorModal";

const BillingManagerNavbar = ({ showCalculator = false }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);

  const navigate=useNavigate()
  const dispatch=useDispatch()

  // Auto-close calculator when leaving Billing Module
  useEffect(() => {
    if (!showCalculator && calculatorOpen) {
      setCalculatorOpen(false);
    }
  }, [showCalculator, calculatorOpen]);


  // ****************************Logout Handle Submit********************
  const handleLogout=()=>{
    localStorage.removeItem("user");
          dispatch(logout())
          toast.success("Logout Successfully! 🚀", {
                          position: "top-right",
                          autoClose: 3000, // Closes after 3 sec
                        });
          navigate("/")

  }



  return (
    <nav className="bg-green-600 text-white h-14 flex items-center justify-between px-4 md:px-8 shadow-md relative z-40">
    
      {/* Left: Role Name */}
      <div className="w-1/3"></div>

      {/* Center: Site Name & Location (Hidden on very small screens) */}
      <div className="hidden sm:flex flex-col items-center text-center">
            <span className="text-base font-medium"> Name:- ABC</span>
            <span className="text-xs">Location:- Pune, India</span>
      </div>

      {/* Right: Calculator Button (Billing Module only) + Profile Image + Dropdown */}
      <div className="relative flex items-center gap-3">
        {showCalculator && (
          <button
            type="button"
            onClick={() => setCalculatorOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer ${
              calculatorOpen
                ? "bg-green-800 text-white ring-2 ring-white/70"
                : "bg-white text-green-700 hover:bg-green-50"
            }`}
            title="Open Billing Calculator"
            aria-label="Toggle Billing Calculator"
          >
            <Calculator className="w-4 h-4" />
            <span className="hidden sm:inline">Calculator</span>
          </button>
        )}

        <div
          className="flex items-center cursor-pointer"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
                <img
                    src={ProfileImage} // Replace with actual image path
                    alt="Profile"
                    className="w-9 h-9 rounded-full border-2 border-white"
                />
          
        </div>



        {/* Dropdown Menu */}
        {dropdownOpen && (
            <div className="absolute right-0 top-11 w-40 bg-white text-black shadow-xl rounded-md z-50 border border-slate-100">
                    <ul className="py-1">
                            <li className="px-4 py-2 hover:bg-gray-200 cursor-pointer">Profile</li>
                            <li className="px-4 py-2 hover:bg-gray-200 cursor-pointer">Settings</li>
                            <li className="px-4 py-2 hover:bg-red-500 hover:text-white cursor-pointer" onClick={handleLogout}>Logout</li>
                    </ul>
            </div>
        )}
      </div>

      {/* Billing Calculator Modal/Drawer */}
      <BillingCalculatorModal
        isOpen={calculatorOpen && showCalculator}
        onClose={() => setCalculatorOpen(false)}
      />
    </nav>
  );
};

export default BillingManagerNavbar;
