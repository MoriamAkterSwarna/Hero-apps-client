import { DiVisualstudio } from "react-icons/di";
import AppCard from "../ui/AppCard";
import { useEffect, useState } from "react";
import LoadingPage from "../ui/LoadingPage";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

const AllAppsPage = () => {
  const [allApps, setAllApps] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCurrentPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch all apps on component mount
  useEffect(() => {
    const fetchAllApps = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/apps`);
        const data = await response.json();

        console.log("Raw response:", data);

        let appList = [];
        if (Array.isArray(data)) {
          appList = data;
        } else if (data.apps && Array.isArray(data.apps)) {
          appList = data.apps;
        } else if (data.data && Array.isArray(data.data)) {
          appList = data.data;
        }

        
        setAllApps(appList);
      } catch (error) {
        console.error("Error fetching apps:", error);
        setAllApps([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllApps();
  }, []);

  // Filter apps based on search
  const filteredApps = allApps.filter((app) => {
    if (!debouncedSearch) return true;

    const searchLower = debouncedSearch.toLowerCase();
    const titleMatch = (app.title || "").toLowerCase().includes(searchLower);
  

    return titleMatch ;
  });

  
  console.log("Filtered apps:", filteredApps.length);

  // Debug first few filtered apps
  if (debouncedSearch) {
    console.log("First filtered app:", filteredApps[0]);
  }

  // Paginate filtered apps
  const totalCount = filteredApps.length;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const startIndex = currentPage * itemsPerPage;
  const paginatedApps = filteredApps.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Handle pagination
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleItemsPerPage = (e) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(0);
  };

  return (
    <div>
      <title>All Apps | Hero Apps</title>

      {/* Header */}
      <div className="py-16">
        <h2 className="text-4xl font-bold text-center text-primary flex justify-center gap-3">
          Our All Applications
          <DiVisualstudio size={48} className="text-secondary"></DiVisualstudio>
        </h2>
        <p className="text-center text-gray-400">
          Explore All Apps on the Market developed by us. We code for Millions
        </p>
      </div>

      {/* Search and Count */}
      <div className="w-11/12 mx-auto flex flex-col-reverse lg:flex-row gap-5 items-start justify-between lg:items-end mt-10">
        <div>
          <h2 className="text-lg underline font-bold">
            ({totalCount}) Apps Found
          </h2>
          {debouncedSearch && (
            <p className="text-sm text-gray-500 mt-1">
              Searching for: "<strong>{debouncedSearch}</strong>"
            </p>
          )}
        </div>
        <div>
          <label className="input max-w-[300px] w-[300px] input-secondary">
            <svg
              className="h-[1em] opacity-50"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <g
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2.5"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </g>
            </svg>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setCurrentPage(0);
              }}
              className=""
              placeholder="Search Apps"
            />
          </label>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <LoadingPage></LoadingPage>
      ) : (
        <>
          {/* Apps Grid */}
          <div className="w-11/12 mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 my-10 gap-5">
            {paginatedApps.length === 0 ? (
              <div className="col-span-full text-center py-10 space-y-10">
                <h2 className="text-6xl font-semibold opacity-60">
                  No Apps Found
                </h2>
                <button
                  onClick={() => setSearchInput("")}
                  className="btn btn-primary"
                >
                  Show All Apps
                </button>
              </div>
            ) : (
              paginatedApps.map((app) => (
                <AppCard key={app.id} app={app}></AppCard>
              ))
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="w-11/12 mx-auto flex flex-col items-center gap-4 my-10">
              {/* Pagination Info */}
              <p className="text-sm text-gray-500">
                Current page: {currentPage + 1} of {totalPages}
              </p>

              {/* Pagination Buttons */}
              <div className="flex justify-center items-center gap-2 flex-wrap">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 0}
                  className="btn btn-sm btn-outline btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Prev
                </button>

                {[...Array(totalPages).keys()].map((page) => (
                  <button
                    key={page}
                    onClick={() => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`btn btn-sm ${
                      currentPage === page
                        ? "btn-primary"
                        : "btn-outline btn-primary"
                    }`}
                  >
                    {page + 1}
                  </button>
                ))}

                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages - 1}
                  className="btn btn-sm btn-outline btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>

              {/* Items Per Page Selector */}
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Items per page:</label>
                <select
                  value={itemsPerPage}
                  onChange={handleItemsPerPage}
                  className="select select-bordered select-sm w-20"
                >
                  <option value="6">6</option>
                  <option value="12">12</option>
                  <option value="24">24</option>
                  <option value="48">48</option>
                </select>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AllAppsPage;
