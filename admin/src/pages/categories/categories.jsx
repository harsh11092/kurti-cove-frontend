import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Tag,
  Layers3,
  CheckCircle2,
  XCircle,
  Eye,
  Pencil,
  Trash2,
  Power,
  MoreVertical,
  ChevronRight,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

export default function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [openMenu, setOpenMenu] = useState(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  // CLOSE MENU ON OUTSIDE CLICK
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuRef.current?.contains(event.target) ||
        triggerRef.current?.contains(event.target)
      ) {
        return;
      }

      setOpenMenu(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // CLOSE MENU ON ESCAPE
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // LOAD CATEGORIES
  const loadCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get("/categories");
      const data = response.data.categories || [];

      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Category loading error:", error);

      alerts.error(
        "Loading Failed",
        error.response?.data?.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // SEARCH
  const filteredCategories = useMemo(() => {
    const searchText = search.toLowerCase();

    return categories.filter(
      (category) =>
        (category.name || "").toLowerCase().includes(searchText) ||
        (category.slug || "").toLowerCase().includes(searchText)
    );
  }, [categories, search]);

  const activeCount = categories.filter(
    (item) => item.isActive
  ).length;

  const inactiveCount = categories.length - activeCount;

  // OPEN FLOATING MENU
  const handleMenuOpen = (event, categoryId) => {
    if (openMenu === categoryId) {
      setOpenMenu(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const menuWidth = 210;
    const menuHeight = 230;

    let left = rect.right - menuWidth;
    let top = rect.bottom + 8;

    if (left < 12) {
      left = 12;
    }

    if (left + menuWidth > window.innerWidth - 12) {
      left = window.innerWidth - menuWidth - 12;
    }

    if (top + menuHeight > window.innerHeight - 12) {
      top = rect.top - menuHeight - 8;
    }

    setMenuPosition({
      top: Math.max(12, top),
      left: Math.max(12, left),
    });

    triggerRef.current = event.currentTarget;
    setOpenMenu(categoryId);
  };

  // DELETE CATEGORY
  const handleDelete = async (id, name) => {
    setOpenMenu(null);

    const result = await alerts.confirm(
      "Delete Category?",
      `Are you sure you want to delete "${name}"?`
    );

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/categories/${id}`);

      setCategories((previous) =>
        previous.filter((item) => item._id !== id)
      );

      await alerts.success(
        "Category Deleted",
        `${name} deleted successfully.`
      );
    } catch (error) {
      console.error("Category delete error:", error);

      alerts.error(
        "Delete Failed",
        error.response?.data?.message ||
          "Unable to delete category."
      );
    }
  };

  // ACTIVE / INACTIVE
  const toggleStatus = async (category) => {
    setOpenMenu(null);

    try {
      const updatedStatus = !category.isActive;

      await api.put(`/categories/${category._id}`, {
        isActive: updatedStatus,
      });

      setCategories((previous) =>
        previous.map((item) =>
          item._id === category._id
            ? { ...item, isActive: updatedStatus }
            : item
        )
      );

      await alerts.success(
        "Status Updated",
        `${category.name} is now ${
          updatedStatus ? "Active" : "Inactive"
        }.`
      );
    } catch (error) {
      console.error("Category status error:", error);

      alerts.error(
        "Update Failed",
        error.response?.data?.message ||
          "Unable to update category status."
      );
    }
  };

  // FLOATING ACTION MENU
  const renderActionMenu = (category) => {
    if (openMenu !== category._id) return null;

    return createPortal(
      <div
        ref={menuRef}
        style={{
          position: "fixed",
          top: `${menuPosition.top}px`,
          left: `${menuPosition.left}px`,
          zIndex: 99999,
        }}
        className="w-[210px] overflow-hidden rounded-2xl border border-[#E5E8DC] bg-[#FFFEF8] p-2 shadow-[0_15px_45px_rgba(25,55,35,0.18)]"
      >
        <div className="border-b border-[#EEECE3] px-3 pb-2 pt-1">
          <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#92998B]">
            Category Actions
          </p>

          <p className="mt-1 truncate text-sm font-semibold text-[#263B2D]">
            {category.name}
          </p>
        </div>

        <div className="space-y-1 pt-2">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              navigate(`/categories/${category._id}`);
            }}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:bg-[#EDF2E7]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E2EBDD] text-[#315D40] transition group-hover:bg-[#D2E2CA]">
              <Eye size={16} />
            </span>

            <span className="flex-1 text-sm font-medium text-[#315D40]">
              View Category
            </span>

            <ChevronRight
              size={15}
              className="text-[#A0AA98] transition group-hover:translate-x-1"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              navigate(`/categories/${category._id}/edit`);
            }}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:bg-[#EDF2E7]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8EFE0] text-[#4F8B50] transition group-hover:bg-[#D9E8D1]">
              <Pencil size={16} />
            </span>

            <span className="flex-1 text-sm font-medium text-[#4F8B50]">
              Edit Category
            </span>

            <ChevronRight
              size={15}
              className="text-[#A0AA98] transition group-hover:translate-x-1"
            />
          </button>

          <button
            type="button"
            onClick={() => toggleStatus(category)}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:bg-[#EDF2E7]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0EEE1] text-[#8A7845] transition group-hover:bg-[#E9E4CE]">
              <Power size={16} />
            </span>

            <span className="flex-1 text-sm font-medium text-[#687044]">
              {category.isActive ? "Deactivate" : "Activate"}
            </span>

            <ChevronRight
              size={15}
              className="text-[#A0AA98] transition group-hover:translate-x-1"
            />
          </button>

          <div className="my-1 border-t border-[#EEECE3]" />

          <button
            type="button"
            onClick={() =>
              handleDelete(category._id, category.name)
            }
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:bg-[#FBEDEA]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8E2DE] text-[#C15D50] transition group-hover:bg-[#F3D3CD]">
              <Trash2 size={16} />
            </span>

            <span className="flex-1 text-sm font-medium text-[#C15D50]">
              Delete Category
            </span>

            <ChevronRight
              size={15}
              className="text-[#D19A91] transition group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className="w-full space-y-6">
      <style>{`
        @keyframes categoryFadeUp {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .category-entry {
          animation: categoryFadeUp 0.55s ease-out both;
        }

        .category-summary-card {
          position: relative;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease,
            border-color 0.3s ease,
            background-color 0.3s ease;
          will-change: transform;
        }

        .category-summary-card:hover {
          transform: translateY(-8px) !important;
          border-color: #A8C78A !important;
          box-shadow: 0 14px 30px rgba(40, 104, 63, 0.15) !important;
          background-color: #FFFFFF !important;
        }

        .category-summary-icon {
          transition:
            transform 0.3s ease,
            background-color 0.3s ease;
        }

        .category-summary-card:hover .category-summary-icon {
          transform: scale(1.1) rotate(5deg);
        }

        .category-summary-card h2 {
          transition: color 0.3s ease;
        }

        .category-summary-card:hover h2 {
          color: #28683F;
        }

        .category-table-row {
          animation: categoryFadeUp 0.4s ease-out both;
          transition: background-color 0.25s ease;
        }

        .category-table-row:hover {
          background-color: #F1F5EB !important;
        }

        .category-image-box {
          transition: transform 0.3s ease;
        }

        .category-table-row:hover .category-image-box {
          transform: scale(1.07);
        }

        .category-table-row:hover .category-image-box img {
          transform: scale(1.1);
        }

        .category-add-button {
          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            background-color 0.25s ease;
        }

        .category-add-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 18px rgba(40, 104, 63, 0.2);
        }

        @media (prefers-reduced-motion: reduce) {
          .category-entry,
          .category-table-row {
            animation: none;
          }

          .category-summary-card,
          .category-summary-icon,
          .category-add-button {
            transition: none;
          }
        }
      `}</style>

      {/* PAGE HEADER */}
      <section className="category-entry flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Categories
          </h1>

          <p className="mt-1 text-sm text-[#687166]">
            Manage your Kurti Cover product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/categories/add")}
          className="category-add-button flex items-center gap-2 rounded-full bg-[#28683F] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1D4933]"
        >
          <Plus size={19} />
          Add Category
        </button>
      </section>

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* TOTAL CATEGORIES */}
        <div
          className="category-summary-card category-entry flex min-h-[115px] cursor-pointer items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm"
          style={{ animationDelay: "0ms" }}
        >
          <div className="category-summary-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E1EBD5]">
            <Layers3 size={26} className="text-[#315D40]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">
              Total Categories
            </p>

            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {categories.length}
            </h2>
          </div>
        </div>

        {/* ACTIVE CATEGORIES */}
        <div
          className="category-summary-card category-entry flex min-h-[115px] cursor-pointer items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm"
          style={{ animationDelay: "100ms" }}
        >
          <div className="category-summary-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E1EBD5]">
            <CheckCircle2 size={26} className="text-[#315D40]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">
              Active Categories
            </p>

            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {activeCount}
            </h2>
          </div>
        </div>

        {/* INACTIVE CATEGORIES */}
        <div
          className="category-summary-card category-entry flex min-h-[115px] cursor-pointer items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm"
          style={{ animationDelay: "200ms" }}
        >
          <div className="category-summary-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5DEDA]">
            <XCircle size={26} className="text-[#B44D40]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">
              Inactive Categories
            </p>

            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {inactiveCount}
            </h2>
          </div>
        </div>
      </section>

      {/* CATEGORY TABLE */}
      <section className="category-entry overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE8DE] p-5">
          <div>
            <h2 className="text-xl font-bold text-[#263B2D]">
              All Categories
            </h2>

            <p className="mt-1 text-xs text-[#899087]">
              Showing {filteredCategories.length} categories
            </p>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899087]"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-full border border-[#E5E3D5] bg-[#FAF9F1] py-2.5 pl-10 pr-4 text-sm text-[#263B2D] outline-none transition focus:border-[#789B61] sm:w-[240px]"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="bg-[#E9ECDD] text-[13px] font-semibold text-[#263B2D]">
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredCategories.map((category, index) => (
                  <tr
                    key={category._id}
                    style={{
                      animationDelay: `${index * 35}ms`,
                    }}
                    className="category-table-row border-b border-[#EEECE3] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="category-image-box flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E5EBD9]">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <Tag
                              size={23}
                              className="text-[#315D40]"
                            />
                          )}
                        </div>

                        <p className="text-sm font-semibold text-[#263B2D]">
                          {category.name}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#687166]">
                      {category.slug}
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-sm text-[#687166]">
                      <p className="line-clamp-2">
                        {category.description || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                          category.isActive
                            ? "bg-[#DDEBD3] text-[#28683F]"
                            : "bg-[#F5DEDA] text-[#B44D40]"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTION BUTTON */}
                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        title="More actions"
                        aria-label={`More actions for ${category.name}`}
                        aria-expanded={openMenu === category._id}
                        onClick={(event) =>
                          handleMenuOpen(event, category._id)
                        }
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 hover:scale-110 ${
                          openMenu === category._id
                            ? "border-[#C8D8BC] bg-[#E7EEDC] text-[#28683F] shadow-sm"
                            : "border-transparent text-[#687166] hover:border-[#E1E7D9] hover:bg-[#F0F3EA] hover:text-[#28683F]"
                        }`}
                      >
                        <MoreVertical size={21} />
                      </button>

                      {renderActionMenu(category)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {loading && (
            <div className="py-14 text-center text-sm text-[#687166]">
              Loading categories...
            </div>
          )}

          {!loading && filteredCategories.length === 0 && (
            <div className="py-14 text-center">
              <Tag
                size={40}
                className="mx-auto mb-3 text-[#A5AE9A]"
              />

              <p className="font-semibold text-[#526052]">
                {categories.length === 0
                  ? "No categories added yet"
                  : "No categories found"}
              </p>

              <p className="mt-1 text-sm text-[#899087]">
                {categories.length === 0
                  ? "Click Add Category to create your first category."
                  : "Try another search."}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}