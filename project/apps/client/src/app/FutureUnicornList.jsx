import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { NewWebFooter } from "./common/NewWebFooter";
import Slider from "react-slick";
import NewWebHeader from "./common/NewWebHeader.jsx";
import { Link, useLocation, useHistory } from "react-router-dom";
import Bridge from "./constants/Bridge.js";
import { Button, Modal, Input, Spin } from "antd";
import { LastUpdatedBadge } from "./components/LastUpdatedBadge";
import { parseBannerImage } from "./helper/utilHelper.js";
import GuestAccessModal from "./components/GuestAccessModal.jsx";

const PAGE_SIZE = 24;
const SCROLL_THRESHOLD = 0.65;
const SEARCH_DEBOUNCE_MS = 400;

const EMPTY_FILTERS = {
  startupName: "",
  category: "",
  stage: "",
  founder: "",
  sponsorName: "",
  published: "",
};

const EMPTY_FILTER_OPTIONS = {
  startupNames: [],
  categories: [],
  stages: [],
  founders: [],
  sponsors: [],
};

export const FutureUnicornList = () => {
  const location = useLocation();
  const history = useHistory();
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [readyToLoad, setReadyToLoad] = useState(false);

  const initialSponsorFilter = useMemo(() => {
    const urlParams = new URLSearchParams(location.search);
    return urlParams.get("sponsorFilter") || "";
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [unicorn, setUnicorn] = useState([]);
  const [filterOptions, setFilterOptions] = useState(EMPTY_FILTER_OPTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    sponsorName: initialSponsorFilter,
  });
  const [draftFilters, setDraftFilters] = useState({
    ...EMPTY_FILTERS,
    sponsorName: initialSponsorFilter,
  });

  const readyToLoadRef = useRef(false);
  const hasMountedSearchRef = useRef(false);
  const filterOptionsLoadedRef = useRef(false);
  const filterOptionsLoadingRef = useRef(false);
  const pageRef = useRef(0);
  const hasMoreRef = useRef(false);
  const loadingRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef(null);
  const showGuestModalRef = useRef(showGuestModal);
  const debouncedSearchRef = useRef(debouncedSearch);
  const filtersRef = useRef(filters);
  const isUnmountedRef = useRef(false);

  readyToLoadRef.current = readyToLoad;
  showGuestModalRef.current = showGuestModal;
  debouncedSearchRef.current = debouncedSearch;
  filtersRef.current = filters;

  const loadFilterOptions = useCallback(() => {
    if (filterOptionsLoadedRef.current || filterOptionsLoadingRef.current) {
      return;
    }
    filterOptionsLoadingRef.current = true;
    Bridge.Unicorn.getUnicornFilterOptions({ udPublished: "Published" })
      .then((result) => {
        if (result && result.status === "1" && result.data) {
          filterOptionsLoadedRef.current = true;
          setFilterOptions({
            startupNames: result.data.startupNames || [],
            categories: result.data.categories || [],
            stages: result.data.stages || [],
            founders: result.data.founders || [],
            sponsors: result.data.sponsors || [],
          });
        }
      })
      .catch((err) => {
        console.error("Failed to load filter options:", err);
      })
      .finally(() => {
        filterOptionsLoadingRef.current = false;
      });
  }, []);

  const fetchUnicorns = useCallback(
    ({ pageToFetch, search, activeFilters, append }) => {
      if (append) {
        if (loadingRef.current || loadingMoreRef.current || !hasMoreRef.current) {
          return;
        }
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        requestIdRef.current += 1;
        loadingRef.current = true;
        setLoading(true);
        setFetchError(false);
        hasMoreRef.current = false;
      }

      const activeRequestId = requestIdRef.current;
      const controller = !append ? new AbortController() : null;
      if (!append) {
        abortControllerRef.current = controller;
      }

      const params = {
        page: pageToFetch,
        pagesize: PAGE_SIZE,
        udPublished: "Published",
        search: search || "",
        startupName: activeFilters.startupName || "",
        category: activeFilters.category || "",
        stage: activeFilters.stage || "",
        founder: activeFilters.founder || "",
        sponsorName: activeFilters.sponsorName || "",
        published: activeFilters.published || "",
      };

      const config = controller ? { signal: controller.signal } : undefined;

      Bridge.Unicorn.unicorndealsPaginated(params, config)
        .then((result) => {
          if (isUnmountedRef.current || activeRequestId !== requestIdRef.current) {
            return;
          }

          if (!result || (result.status !== "1" && result.status !== 1)) {
            if (!append) {
              setFetchError(true);
            }
            return;
          }

          const rows = Array.isArray(result.data) ? result.data : [];
          const more = Boolean(result.hasMore);

          if (append) {
            setUnicorn((prev) => {
              const seen = new Set(prev.map((item) => item.unicornDealID));
              const nextRows = rows.filter(
                (item) => !seen.has(item.unicornDealID)
              );
              return [...prev, ...nextRows];
            });
          } else {
            setUnicorn(rows);
            setHasFetched(true);
          }

          setFetchError(false);
          pageRef.current = pageToFetch;
          hasMoreRef.current = more;

          if (!append && !filterOptionsLoadedRef.current) {
            loadFilterOptions();
          }
        })
        .catch((err) => {
          if (isUnmountedRef.current || activeRequestId !== requestIdRef.current) {
            return;
          }
          if (err && (err.name === "CanceledError" || err.name === "AbortError")) {
            if (!append) {
              setFetchError(true);
            }
            return;
          }
          console.error("Failed to fetch future unicorns:", err);
          if (!append) {
            setFetchError(true);
          }
        })
        .finally(() => {
          if (isUnmountedRef.current) {
            return;
          }
          if (append) {
            loadingMoreRef.current = false;
            setLoadingMore(false);
          } else if (activeRequestId === requestIdRef.current) {
            loadingRef.current = false;
            setLoading(false);
          }
        });
    },
    [loadFilterOptions]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const sponsorFilter = urlParams.get("sponsorFilter") || "";
    if (sponsorFilter && sponsorFilter !== filtersRef.current.sponsorName) {
      setFilters((prev) => ({ ...prev, sponsorName: sponsorFilter }));
      setDraftFilters((prev) => ({ ...prev, sponsorName: sponsorFilter }));
    }
  }, [location.search]);

  useEffect(() => {
    isUnmountedRef.current = false;
    const investor = localStorage.getItem("investor_id");
    const founder = localStorage.getItem("founder_id");
    const isLoggedIn = investor || founder;

    const guestUntil = localStorage.getItem("unicorn_guest_until");
    const now = Date.now();
    const shouldShowModal = !isLoggedIn && (!guestUntil || now > Number(guestUntil));

    if (shouldShowModal) {
      // show guest modal, do NOT call API yet
      setShowGuestModal(true);
    } else {
      // logged in or valid guest -> enable initial 24-card load
      setReadyToLoad(true);
    }

    return () => {
      isUnmountedRef.current = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Debounce search input before hitting backend
  useEffect(() => {
    if (!hasMountedSearchRef.current) {
      hasMountedSearchRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch page 0 on initial ready state and whenever debounced search or applied filters change
  useEffect(() => {
    if (!readyToLoad || showGuestModal) {
      return;
    }
    fetchUnicorns({
      pageToFetch: 0,
      search: debouncedSearch,
      activeFilters: filters,
      append: false,
    });
  }, [readyToLoad, showGuestModal, debouncedSearch, filters, fetchUnicorns]);

  // Body scroll class + infinite scroll trigger at 65% page scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollTop > 30) {
        document.body.classList.add("newClass");
      } else {
        document.body.classList.remove("newClass");
      }

      if (
        !readyToLoadRef.current ||
        showGuestModalRef.current ||
        loadingRef.current ||
        loadingMoreRef.current ||
        !hasMoreRef.current
      ) {
        return;
      }

      const windowHeight = window.innerHeight || 0;
      const docHeight = document.documentElement.scrollHeight || 0;
      if (docHeight > 0 && (scrollTop + windowHeight) / docHeight >= SCROLL_THRESHOLD) {
        fetchUnicorns({
          pageToFetch: pageRef.current + 1,
          search: debouncedSearchRef.current,
          activeFilters: filtersRef.current,
          append: true,
        });
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [fetchUnicorns]);

  // Create stable random selections for tags (random on page load, stable during session)
  const randomTagSelections = useMemo(() => {
    const selections = {};
    return selections;
  }, []);

  const getRandomTag = (item) => {
    const itemId = item.udID || item.tudTempUdID || Math.random();

    if (!randomTagSelections[itemId]) {
      const tags = item.udTag
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);
      if (tags.length > 0) {
        randomTagSelections[itemId] =
          tags[Math.floor(Math.random() * tags.length)];
      }
    }

    return randomTagSelections[itemId];
  };

  const handleApplyFilters = () => {
    setFilters(draftFilters);
    setShowModal(false);
  };

  const handleRetry = () => {
    fetchUnicorns({
      pageToFetch: 0,
      search: debouncedSearchRef.current,
      activeFilters: filtersRef.current,
      append: false,
    });
  };

  function SimpleNextArrow(props) {
    const { onClick } = props;
    return (
      <>
        <div className="nextArrow" onClick={onClick}>
          <span class="next-arrows slick-arrow">
            <i class="fa fa-angle-right" aria-hidden="true"></i>
          </span>
        </div>
      </>
    );
  }

  function SimplePrevArrow(props) {
    const { onClick } = props;
    return (
      <>
        <div className="prevArrow" onClick={onClick}>
          <span class="prev-arrows slick-arrow">
            {" "}
            <i class="fa fa-angle-left" aria-hidden="true"></i>{" "}
          </span>
        </div>
      </>
    );
  }

  const sliderSettings = {
    dots: true,
    infinite: true,
    arrows: false,
    speed: 2000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplaySpeed: 3000,
    autoplay: true,

    prevArrow: <SimplePrevArrow />,
    nextArrow: <SimpleNextArrow />,

    responsive: [
      {
        breakpoint: 1200,
        settings: {
          autoplay: true,
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 993,
        settings: {
          autoplay: true,
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 600,
        settings: {
          autoplay: false,
          speed: 100,
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 400,
        settings: {
          arrows: false,
          speed: 100,
          slidesToShow: 1,
          slidesToScroll: 1,
          autoplay: false,
        },
      },
    ],
  };

  return (
    <div>
      <GuestAccessModal
      visible={showGuestModal}
      onClose={() => {
        setShowGuestModal(false);
        setReadyToLoad(true);
      }}
    />
    <div
      style={{
        filter: showGuestModal ? "blur(4px)" : "none",
        pointerEvents: showGuestModal ? "none" : "auto",
        transition: "filter 0.2s ease",
      }}
    >
      <div classname="newabout">
        <NewWebHeader newabout={"newabout"} />
      </div>
      <style>
        {`
          /* Card banner image box */
          .img-community-box {
            width: 100%;
            height: 180px;                /* desktop default */
            overflow: hidden;
            position: relative;
            border-radius: 12px 12px 0 0;
            background: #ffffff;          /* neutral background for letterboxing */
            display: flex;
            align-items: center;          /* vertical center */
            justify-content: center;      /* horizontal center */
           }

          /* Banner image: keep original aspect, never stretch (hardened) */
          .img-community-box > img {
            width: auto !important;        /* keep original aspect */
            height: auto !important;       /* keep original aspect */
            max-width: 100% !important;    /* scale down if wider than box */
            max-height: 100% !important;   /* scale down if taller than box */
            object-fit: initial !important; /* ignore any global cover/contain */
            display: block !important;      /* avoid inline gaps */
            flex: 0 0 auto !important;     /* do not stretch in flex context */
            image-rendering: auto !important;
          }

          .community-all-contents {
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            overflow: hidden;
            height: 100%;
            display: flex;
            flex-direction: column;
            border: 1px solid #e5e7eb;
          }

          /* Card Grid (match Founder/Investor) */
          .card-container {
            width: 100%;
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 10px;               /* slightly tighter */
            box-sizing: border-box;
          }

          .cards-grid {
            display: grid;
            gap: 20px;
            width: 100%;
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          /* Desktop (≥1440px): 4 cards per row */
          @media (min-width: 1440px) {
            .cards-grid {
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 18px;
              align-items: stretch;
            }
            .card-container { padding: 0 16px; }
          }

          /* Large Laptop (≥1200px): 4 cards per row */
          @media (min-width: 1200px) and (max-width: 1439px) {
            .cards-grid {
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 22px;
              align-items: stretch;
            }
            .card-container { padding: 0 16px; }
          }

          /* Laptop (≥1024px): 3 cards per row */
          @media (min-width: 1024px) and (max-width: 1199px) {
            .cards-grid {
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 20px;
              align-items: stretch;
            }
          }

          /* Large Tablet (≥992px): 3 cards per row */
          @media (min-width: 992px) and (max-width: 1023px) {
            .cards-grid {
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 20px;
              align-items: stretch;
            }
          }

          /* Tablet (≥768px): 2 cards per row */
          @media (min-width: 768px) and (max-width: 991px) {
            .cards-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 18px;
              align-items: stretch;
            }
            .card-container { padding: 0 10px; }
          }

          /* Large Mobile (≥576px): 2 cards per row */
          @media (min-width: 576px) and (max-width: 767px) {
            .cards-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 16px;
              align-items: stretch;
            }
            .card-container { padding: 0 12px; margin: 0 6px; }
          }

          /* Small Mobile (<576px): 1 card per row */
          @media (max-width: 575px) {
            .cards-grid {
              grid-template-columns: minmax(0, 1fr);
              gap: 16px;
              align-items: stretch;
            }
            .card-container { padding: 0 12px; margin: 0 8px; }
          }

          /* Mobile heights to match other pages */
          @media (min-width: 576px) and (max-width: 767px) { .img-community-box { height: 200px; } }
          @media (max-width: 768px) { .img-community-box { height: 200px; } }
          @media (max-width: 480px) { .img-community-box { height: 200px; } }

          /* Override any global styles that alter image box */
          .grid-card-item .img-community-box,
          .community-all-contents .img-community-box {
            border-top: none !important;
            border: none !important;
            padding: 0 !important;
            background: transparent !important;
          }

          /* Neutralize Bootstrap container padding/margins and gutters just for this page */
          .unicorn-list-container {
            max-width: 100% !important;         /* ignore Bootstrap container widths */
            padding-left: 0 !important;         /* kill side padding from .container */
            padding-right: 0 !important;
            margin-left: 0 !important;          /* avoid extra outer margins */
            margin-right: 0 !important;
          }
          .unicorn-list-container .row {
            --bs-gutter-x: 0 !important;        /* remove horizontal gutters */
            margin-left: 20px !important;
            margin-right: 20px !important;
          }

          /* Trim outer section padding if any */
          section.community-sections {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }

          /* Search bar: align left with cards, responsive width */
          .search-bar-container {
            width: 100%;
            max-width: 1400px;
            margin: 0 auto 24px auto;
            padding: 0 10px;               /* match card-container base */
            box-sizing: border-box;
          }
          .search-bar-container .search-input {
            width: 100%;                   /* mobile: full width */
          }

          /* Desktop/Laptop: 60% width */
          /* 1024–1199px: match card-container base padding (0 10px) */
          @media (min-width: 1024px) and (max-width: 1199px) {
            .search-bar-container {
              padding: 0 10px;             /* match card-container at this breakpoint */
            }
            .search-bar-container .search-input {
              width: 60%;
            }
          }

          /* ≥1200px: match card-container desktop padding (0 16px) */
          @media (min-width: 1200px) {
            .search-bar-container {
              padding: 0 16px;             /* match card-container on large desktop */
            }
            .search-bar-container .search-input {
              width: 60%;
            }
          }

          /* Tablet/Mobile: 100% width */
          @media (max-width: 1023px) {
            .search-bar-container .search-input {
              width:96%;
            }
          }

          /* Match card-container padding at each breakpoint */
          @media (min-width: 1440px) {
            .search-bar-container { padding: 0 16px; }
          }
          @media (min-width: 1200px) and (max-width: 1439px) {
            .search-bar-container { padding: 0 16px; }
          }
          @media (min-width: 768px) and (max-width: 991px) {
            .search-bar-container { padding: 0 10px; }
          }
          @media (min-width: 576px) and (max-width: 767px) {
            .search-bar-container { padding: 0 12px; margin-left: 8px; margin-right: 8px; }
          }
          @media (max-width: 575px) {
            .search-bar-container { padding: 0 12px; margin-left: 10px; margin-right: 10px; }
          }

          /* Filter bar base styles */
          .filter-bar-container {
            display: flex;
            align-items: center;
            justify-content: flex-end;
          }

          /* Default (mobile/tablet): stack search on top, filter below */
          .search-with-filter-row {
            display: block;                /* no flex by default */
          }

          .search-with-filter-row .filter-bar-container {
            width: 100%;
            max-width: 1400px;
            margin: 8px auto 0 auto;      /* small gap under input */
            padding: 0 10px;
            box-sizing: border-box;
          }

          /* Tablet (768–991px): match search-bar-container padding */
          @media (min-width: 768px) and (max-width: 991px) {
            .search-with-filter-row .filter-bar-container {
              padding: 0 16px;
              margin-left: 0;
              margin-right: 0;
            }
          }

          /* Large Mobile (576–767px): match search-bar-container padding/margin */
          @media (min-width: 576px) and (max-width: 767px) {
            .search-with-filter-row .filter-bar-container {
              padding: 0 12px;
              margin-left: 8px;
              margin-right: 8px;
            }
          }

          /* Small Mobile (<576px): match search-bar-container padding/margin */
          @media (max-width: 575px) {
            .search-with-filter-row .filter-bar-container {
              padding: 0 28px;
              margin-left: 10px;
              margin-right: 10px;
            }
          }

          /* Desktop only: search left, filter right in same row */
          @media (min-width: 1024px) {
            .search-with-filter-row {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }

            .search-with-filter-row .filter-bar-container {
              width: auto;
              max-width: none;
              margin: 0;
              padding: 0 25px;
            }
          }
        `}
      </style>
      <section className="community-sections">
        <div className="container unicorn-list-container">
          <div className="row">
            <div class="heading-title founder-text">
              <p>
                <span></span>{" "}
              </p>
              <h3>List of Future Unicorns</h3>
            </div>
          </div>

          {/* Search Bar + Filter in same row */}
          <div className="search-bar-container search-with-filter-row">
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input py-2"
            />
            {/* Filter Icon */}
            <div className="filter-bar-container">
              <div
                className="search-input-unicorn1-filter"
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 className="mx-4">Filters</h2>
                <span
                  onClick={() => {
                    setDraftFilters(filters);
                    setShowModal(true);
                    if (!filterOptionsLoadedRef.current) {
                      loadFilterOptions();
                    }
                  }}
                  style={{ cursor: "pointer" }}
                  className="filter-span"
                >
                  <i className="fa-solid fa-filter"></i>
                </span>
              </div>
            </div>
          </div>

          <div className="list-container list-mobile-only">
            {/* Filter Modal */}
            <Modal
              visible={showModal}
              onCancel={() => setShowModal(false)}
              centered
              footer={[
                <Button
                  key="back"
                  onClick={() => {
                    setDraftFilters(EMPTY_FILTERS);
                    setFilters(EMPTY_FILTERS);
                    setShowModal(false);
                  }}
                >
                  Reset
                </Button>,
                <Button
                  key="submit"
                  type="primary"
                  onClick={handleApplyFilters}
                >
                  Apply
                </Button>,
              ]}
            >
              <div className="inside-filter">
                <div className="mb-3">
                  <label htmlFor="startupName">
                    View by Future Unicorn Name:
                  </label>
                  <select
                    id="startupName"
                    value={draftFilters.startupName}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        startupName: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    {filterOptions.startupNames.map((name, index) => (
                      <option key={index} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label htmlFor="category">View by Sector:</label>
                  <select
                    id="category"
                    value={draftFilters.category}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        category: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    {filterOptions.categories.map((category, index) => (
                      <option key={index} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label htmlFor="stage">View by Stage:</label>
                  <select
                    id="stage"
                    value={draftFilters.stage}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        stage: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    {filterOptions.stages.map((stage, index) => (
                      <option key={index} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label htmlFor="founder">View by Founder Name:</label>
                  <select
                    id="founder"
                    value={draftFilters.founder}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        founder: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    {filterOptions.founders.map((founderName, index) => (
                      <option key={index} value={founderName}>
                        {founderName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label htmlFor="sponsorName">View by Sponsor Name:</label>
                  <select
                    id="sponsorName"
                    value={draftFilters.sponsorName}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        sponsorName: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    {filterOptions.sponsors.map((sponsorName, index) => (
                      <option key={index} value={sponsorName}>
                        {sponsorName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label htmlFor="published">Published:</label>
                  <select
                    id="published"
                    value={draftFilters.published}
                    onChange={(e) =>
                      setDraftFilters({
                        ...draftFilters,
                        published: e.target.value,
                      })
                    }
                    className="form-control"
                  >
                    <option value="">--Select--</option>
                    <option value="14days">Last 14 Days</option>
                    <option value="1month">Last 1 Month</option>
                    <option value="3months">Last 3 Months</option>
                    <option value="6months">Last 6 Months</option>
                    <option value="1year">Last 1 Year</option>
                  </select>
                </div>
              </div>
            </Modal>

            {/* Filtered Cards - CSS Grid (matches Founder/Investor) */}
            <div className="row justify-content-center">
              <div className="card-container">
                {loading || (!hasFetched && !fetchError && !showGuestModal) ? (
                  <div className="text-center py-5">
                    <Spin size="large" />
                  </div>
                ) : fetchError && (!unicorn || unicorn.length === 0) ? (
                  <div className="text-center py-5">
                    <h4 className="mb-3">Unable to load Future Unicorns. Please try again.</h4>
                    <Button type="primary" onClick={handleRetry}>
                      Retry
                    </Button>
                  </div>
                ) : (
                  <div className="cards-grid">
                    {unicorn && unicorn.length > 0 ? (
                      unicorn.map((item) => (
                      <div
                        key={item.unicornDealID}
                        className="grid-card-item"
                        onClick={() => {
                          history.push(`/FutureUnicorn/${item.udUrlName}`);
                        }}
                      >
                        <div
                          className="community-all-contents"
                          style={{
                            minHeight: "300px",
                            display: "flex",
                            flexDirection: "column",
                            height: "100%",
                            position: "relative",
                            cursor: "pointer",
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.transform = "scale(1.05)";
                            e.currentTarget.style.backgroundColor =
                              "rgba(240, 240, 240, 0.8)";
                            e.currentTarget.style.zIndex = "100";
                            // Make all child sections transparent to show parent background
                            const paragraphBoxes =
                              e.currentTarget.querySelectorAll(
                                ".community-paragraph-box"
                              );
                            paragraphBoxes.forEach((box) => {
                              box.style.backgroundColor = "transparent";
                            });
                            const cardBottomContainers =
                              e.currentTarget.querySelectorAll(
                                ".card-bottom-container"
                              );
                            cardBottomContainers.forEach((box) => {
                              box.style.backgroundColor = "transparent";
                            });
                            // Also update View More button
                            const viewMoreBtn =
                              e.currentTarget.querySelector(".btn-com");
                            if (viewMoreBtn) {
                              viewMoreBtn.style.backgroundColor =
                                "rgba(240, 240, 240, 0.8)";
                              viewMoreBtn.style.borderColor =
                                "rgba(240, 240, 240, 0.8)";
                            }
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.transform = "scale(1)";
                            e.currentTarget.style.backgroundColor = "white";
                            e.currentTarget.style.zIndex = "1";
                            // Reset all child sections
                            const paragraphBoxes =
                              e.currentTarget.querySelectorAll(
                                ".community-paragraph-box"
                              );
                            paragraphBoxes.forEach((box) => {
                              box.style.backgroundColor = "";
                            });
                            const cardBottomContainers =
                              e.currentTarget.querySelectorAll(
                                ".card-bottom-container"
                              );
                            cardBottomContainers.forEach((box) => {
                              box.style.backgroundColor = "";
                            });
                            // Reset View More button
                            const viewMoreBtn =
                              e.currentTarget.querySelector(".btn-com");
                            if (viewMoreBtn) {
                              viewMoreBtn.style.backgroundColor = "";
                              viewMoreBtn.style.borderColor = "";
                            }
                          }}
                        >
                          <div className="img-community-box">
                            <img
                              src={
                                (item.udBannerImage &&
                                  `${
                                    process.env.REACT_APP_IMAGE_BASE_URL ||
                                    process.env.REACT_APP_BASE_URL
                                  }api/uploads/unicorndeals/${
                                    item.tudTempUdID
                                  }/${parseBannerImage(item.udBannerImage)}`) ||
                                "https://growth91.com/api/uploads/deal/banner/34/1719999515.jpg"
                              }
                              alt="Banner"
                            />
                          </div>
                          <div className="community-paragraph-box">
                            <ul>
                              <li style={{ width: "100%" }}>
                                <img
                                  src={
                                    (item.udLogoImage &&
                                      `${
                                        process.env.REACT_APP_IMAGE_BASE_URL ||
                                        process.env.REACT_APP_BASE_URL
                                      }api/uploads/unicorndeals/${
                                        item.tudTempUdID
                                      }/${JSON.parse(item.udLogoImage)}`) ||
                                    "https://growth91.com/api/uploads/deal/logo/34/1719999515.jpg"
                                  }
                                  alt="Logo"
                                />
                                <h5>{item.udStartupName}</h5>
                              </li>
                            </ul>
                            <p
                              style={{
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                display: "-webkit-box",
                              }}
                            >
                              {item.udDealDescription}
                            </p>
                          </div>
                          <div
                            className="community-paragraph-box card-bottom-container"
                            style={{
                              display: "block", // ensure vertical layout
                              width: "100%",
                            }}
                          >

                            {/* BOTTOM ROW: View More + Last Updated */}
                            <div
                              style={{
                                display: "flex",
                                width: "100%",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <Link
                                to={`/FutureUnicorn/${item.udUrlName}`}
                                className="btn-com"
                              >
                                View More
                              </Link>

                              <LastUpdatedBadge
                                udPublishedDate={item.udPublishedDate}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                      <div className="text-center mt-4" style={{ gridColumn: "1 / -1" }}>
                        <h4>No Data Found</h4>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {loadingMore && (
              <div className="text-center py-4">
                <Spin />
              </div>
            )}
          </div>

          <NewWebFooter />
        </div>
      </section>

    </div>
    </div>
  );
};
