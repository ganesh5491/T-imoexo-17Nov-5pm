// import { useParams, Link } from "react-router-dom";
// import { useState, useEffect } from "react";
// import {
//   FacebookIcon,
//   LinkedinIcon,
//   Mail,
//   MessageCircle,
//   Loader2,
// } from "lucide-react";
// import { toast } from "sonner";
// import { API_BASE_URL } from "@/config/api";

// interface BlogPost {
//   id: string;
//   title: string;
//   excerpt: string;
//   content: string;
//   type: string;
//   author: string;
//   author_linkedin?: string;
//   author_title?: string;
//   author_photo?: string;
//   featured_image: string;
//   views: number;
//   created_at: string;
//   updated_at: string;
//   tags?: string;
// }

// interface Comment {
//   id: number;
//   blog_post_id: number;
//   name: string;
//   email: string;
//   comment: string;
//   status: string;
//   created_at: string;
// }

// const BlogPost = () => {
//   const { slug, id } = useParams();
//   const [post, setPost] = useState<BlogPost | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [toc, setToc] = useState<
//     Array<{ text: string; id: string; active?: boolean }>
//   >([]);

//   const [comments, setComments] = useState<Comment[]>([]);
//   const [submittingComment, setSubmittingComment] = useState(false);

//   const [commentFormData, setCommentFormData] = useState({
//     name: "",
//     email: "",
//     comment: "",
//   });

//   // Fetch Blog
//   useEffect(() => {
//     const fetchPost = async () => {
//       try {
//         const query = slug ? `slug=${slug}` : `id=${id}`;
//         const res = await fetch(`${API_BASE_URL}/public-blogs.php?${query}`);
//         const txt = await res.text();

//         let data;
//         try {
//           data = JSON.parse(txt);
//         } catch {
//           throw new Error("Invalid JSON from server");
//         }

//         if (data.success && data.data) setPost(data.data);
//         else setError("Blog not found");
//       } catch (err: any) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPost();
//   }, [slug, id]);

//   // Fetch comments
//   useEffect(() => {
//     if (!post?.id) return;

//     const fetchComments = async () => {
//       const res = await fetch(`${API_BASE_URL}/comments.php?blog_id=${post.id}`);
//       const data = await res.json();
//       if (data.success) setComments(data.data);
//     };

//     fetchComments();
//   }, [post?.id]);

//   // Generate table of contents and add IDs to actual headings
//   useEffect(() => {
//     if (!post?.content) return;

//     // Wait for content to be rendered in the DOM
//     setTimeout(() => {
//       const contentDiv = document.querySelector('.blog-content');
//       if (!contentDiv) return;

//       const h2s = contentDiv.querySelectorAll("h2");

//       const tocItems = Array.from(h2s).map((h, idx) => {
//         const id =
//           h.id ||
//           `section-${idx}-${h.textContent
//             ?.toLowerCase()
//             .replace(/\s+/g, "-")
//             .replace(/[^\w-]/g, "")}`;

//         h.setAttribute("id", id);
//         return { text: h.textContent || "", id };
//       });

//       setToc(tocItems);
//     }, 100);
//   }, [post?.content]);

//   // Scroll-spy TOC
//   useEffect(() => {
//     if (!toc.length) return;

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           const id = entry.target.getAttribute("id");
//           if (entry.isIntersecting) {
//             setToc((prev) =>
//               prev.map((item) => ({
//                 ...item,
//                 active: item.id === id,
//               }))
//             );
//           }
//         });
//       },
//       { threshold: 0.4 }
//     );

//     toc.forEach((item) => {
//       const el = document.getElementById(item.id);
//       if (el) observer.observe(el);
//     });

//     return () => observer.disconnect();
//   }, [toc]);

//   // Submit Comment
//   const handleCommentSubmit = async (e: any) => {
//     e.preventDefault();
//     if (!post?.id) return;

//     setSubmittingComment(true);

//     try {
//       const res = await fetch(`${API_BASE_URL}/comments.php`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ blog_post_id: post.id, ...commentFormData }),
//       });

//       const data = await res.json();
//       if (data.success) {
//         toast.success("Comment submitted!");
//         setCommentFormData({ name: "", email: "", comment: "" });
//       }
//     } finally {
//       setSubmittingComment(false);
//     }
//   };

//   // UI – Loading
//   if (loading)
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-white">
//         <Loader2 className="w-10 h-10 animate-spin text-blue-700" />
//       </div>
//     );

//   // UI – Error
//   if (error || !post)
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-white">
//         <div className="text-center">
//           <h2 className="text-xl font-semibold mb-4">{error}</h2>
//           <Link to="/resources" className="text-blue-600 underline">
//             Go back to resources
//           </Link>
//         </div>
//       </div>
//     );

//   return (
//     <div className="bg-[#F7F9FC] min-h-screen">
//       {/* FULL RESPONSIVE LAYOUT */}
//       <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-10 lg:py-16 flex flex-col lg:flex-row gap-10">

//         {/* LEFT SIDEBAR — TOC */}
//         <aside className="w-full lg:w-64 flex-shrink-0">
//           <div className="bg-white border border-gray-200 rounded-xl shadow p-5 sticky top-24">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Table of Contents
//             </h3>

//             <ul className="space-y-2">
//               {toc.map((item) => (
//                 <li key={item.id}>
//                   <a
//                     href={`#${item.id}`}
//                     className={`text-sm block transition ${item.active
//                       ? "text-blue-700 font-semibold"
//                       : "text-gray-600 hover:text-blue-600"
//                       }`}
//                   >
//                     {item.text}
//                   </a>
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </aside>

//         {/* RIGHT SIDE — BLOG CONTENT */}
//         <article className="flex-1">
//           {/* CARD LAYOUT */}
//           <div className="bg-white rounded-xl shadow border border-gray-200 p-6 md:p-10">

//             {/* Title */}
//             <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
//               {post.title}
//             </h1>

//             {/* Author */}
//             <div className="mt-6 flex items-center gap-4">
//               <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
//                 {post.author_photo ? (
//                   <img
//                     src={post.author_photo}
//                     alt={post.author}
//                     className="w-full h-full object-cover"
//                     onError={(e) => {
//                       e.currentTarget.style.display = 'none';
//                       e.currentTarget.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-blue-600 text-white font-semibold text-lg">${post.author.charAt(0).toUpperCase()}</div>`;
//                     }}
//                   />
//                 ) : (
//                   <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-semibold text-lg">
//                     {post.author.charAt(0).toUpperCase()}
//                   </div>
//                 )}
//               </div>

//               <div>
//                 <p className="font-semibold text-gray-900">{post.author}</p>
//                 <p className="text-sm text-gray-500">{post.author_title}</p>
//               </div>
//             </div>

//             {/* Date */}
//             <div className="mt-3 text-sm text-gray-500">
//               {new Date(post.created_at).toLocaleDateString()} • {post.views} views
//             </div>

//             {/* Featured Image */}
//             {post.featured_image && (
//               <img
//                 src={post.featured_image}
//                 alt={post.title}
//                 className="w-full rounded-xl mt-8 mb-10 shadow border border-gray-200 object-cover max-h-[420px]"
//                 onError={(e) => {
//                   e.currentTarget.src = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=420&fit=crop';
//                 }}
//               />
//             )}

//             {/* Blog Content */}
//             <div
//               className="blog-content prose prose-lg max-w-none text-gray-800 leading-relaxed"
//               dangerouslySetInnerHTML={{ __html: post.content }}
//             />

//             {/* Tags */}
//             {post.tags && (
//               <div className="mt-10 flex flex-wrap gap-2">
//                 {post.tags.split(",").map((tag) => (
//                   <span
//                     key={tag}
//                     className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
//                   >
//                     {tag.trim()}
//                   </span>
//                 ))}
//               </div>
//             )}

//             {/* SHARE */}
//             <div className="mt-10">
//               <h3 className="font-semibold text-lg text-gray-900 mb-3">
//                 Share this article
//               </h3>

//               <div className="flex gap-3">
//                 <button
//                   onClick={() =>
//                     window.open(
//                       `https://www.facebook.com/sharer/sharer.php?u=${location.href}`
//                     )
//                   }
//                   className="p-2 bg-blue-600 text-white rounded-lg"
//                 >
//                   <FacebookIcon className="w-5 h-5" />
//                 </button>

//                 <button
//                   onClick={() =>
//                     window.open(
//                       `https://www.linkedin.com/sharing/share-offsite/?url=${location.href}`
//                     )
//                   }
//                   className="p-2 bg-blue-700 text-white rounded-lg"
//                 >
//                   <LinkedinIcon className="w-5 h-5" />
//                 </button>

//                 <button
//                   onClick={() =>
//                     window.open(
//                       `https://api.whatsapp.com/send?text=${post.title} - ${location.href}`
//                     )
//                   }
//                   className="p-2 bg-green-600 text-white rounded-lg"
//                 >
//                   <MessageCircle className="w-5 h-5" />
//                 </button>

//                 <button
//                   onClick={() =>
//                     (window.location.href = `mailto:?subject=${post.title}&body=${location.href}`)
//                   }
//                   className="p-2 bg-gray-700 text-white rounded-lg"
//                 >
//                   <Mail className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>

//             {/* COMMENTS */}
//             {comments.length > 0 && (
//               <div className="mt-14">
//                 <h3 className="text-2xl font-semibold text-gray-900 mb-6">
//                   Comments ({comments.length})
//                 </h3>

//                 <div className="space-y-4">
//                   {comments.map((c) => (
//                     <div
//                       key={c.id}
//                       className="bg-gray-50 rounded-xl p-4 border border-gray-200"
//                     >
//                       <p className="font-semibold text-gray-900">{c.name}</p>
//                       <p className="text-xs text-gray-500">
//                         {new Date(c.created_at).toLocaleDateString()}
//                       </p>
//                       <p className="mt-2 text-gray-700">{c.comment}</p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* COMMENT FORM */}
//             <div className="mt-14">
//               <h3 className="text-2xl font-semibold text-gray-900 mb-6">
//                 Leave a Comment
//               </h3>

//               <form onSubmit={handleCommentSubmit} className="space-y-4">
//                 <input
//                   type="text"
//                   required
//                   placeholder="Your Name"
//                   value={commentFormData.name}
//                   onChange={(e) =>
//                     setCommentFormData({ ...commentFormData, name: e.target.value })
//                   }
//                   className="w-full border border-gray-300 rounded-xl px-4 py-3"
//                 />

//                 <input
//                   type="email"
//                   required
//                   placeholder="Email Address"
//                   value={commentFormData.email}
//                   onChange={(e) =>
//                     setCommentFormData({ ...commentFormData, email: e.target.value })
//                   }
//                   className="w-full border border-gray-300 rounded-xl px-4 py-3"
//                 />

//                 <textarea
//                   rows={5}
//                   required
//                   placeholder="Write your comment..."
//                   value={commentFormData.comment}
//                   onChange={(e) =>
//                     setCommentFormData({
//                       ...commentFormData,
//                       comment: e.target.value,
//                     })
//                   }
//                   className="w-full border border-gray-300 rounded-xl px-4 py-3"
//                 ></textarea>

//                 <button
//                   type="submit"
//                   disabled={submittingComment}
//                   className="bg-blue-700 text-white px-6 py-3 rounded-xl hover:bg-blue-800 transition disabled:bg-gray-400"
//                 >
//                   {submittingComment ? "Submitting..." : "Post Comment"}
//                 </button>
//               </form>
//             </div>

//           </div>
//         </article>
//       </div>
//     </div>
//   );
// };

// export default BlogPost;
// src/components/BlogPost.tsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Facebook,
  Linkedin,
  MailPlus,
  MessageCircle,
  Loader2,
  Menu,
  X,
  Clock,
  Eye,
  Share2,
  ChevronRight,
  ArrowUp,
} from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "@/config/api";

/**
 * Premium BlogPost component
 * - TypeScript + React.FC
 * - Stable TOC generation + MutationObserver
 * - IntersectionObserver scroll-spy
 * - Accessible buttons and keyboard-friendly interactions
 * - Comments + Comment Form with submit
 */

/* ----------------------------- Type Definitions --------------------------- */
interface BlogPostType {
  id: string;
  title: string;
  excerpt?: string;
  content: string;
  type?: string;
  author: string;
  author_linkedin?: string;
  author_title?: string;
  author_photo?: string;
  featured_image?: string;
  views: number;
  created_at: string;
  updated_at?: string;
  tags?: string;
}

interface CommentType {
  id: number;
  blog_post_id: number;
  name: string;
  email: string;
  comment: string;
  status?: string;
  created_at: string;
}

/* ------------------------------- Component -------------------------------- */
const BlogPost: React.FC = () => {
  const { slug, id } = useParams<{ slug?: string; id?: string }>();

  // Core state
  const [post, setPost] = useState<BlogPostType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Table of contents & content refs
  const [toc, setToc] = useState<
    Array<{ text: string; id: string; level: number; active?: boolean }>
  >([]);
  const contentRef = useRef<HTMLDivElement | null>(null);

  // Comments
  const [comments, setComments] = useState<CommentType[]>([]);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentFormData, setCommentFormData] = useState({
    name: "",
    email: "",
    comment: "",
  });

  // UI states
  const [tocOpen, setTocOpen] = useState(false);

  // Refs for observers and controllers so we can cleanup reliably
  const tocMutationObserverRef = useRef<MutationObserver | null>(null);
  const tocIntersectionObserverRef = useRef<IntersectionObserver | null>(null);
  const tocGenerateDebounceRef = useRef<number | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);

  /* --------------------------- Utility: safeId ---------------------------- */
  // Generates stable, safe id for a heading text and index
  const safeId = (idx: number, text: string) => {
    return `heading-${idx}-${text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .substring(0, 50)}`;
  };

  /* --------------------------- Fetch blog post --------------------------- */
  useEffect(() => {
    setLoading(true);
    setError(null);
    setPost(null);

    // Abort controller so if component unmounts we cancel fetch
    const ac = new AbortController();
    fetchAbortRef.current = ac;

    const query = slug ? `slug=${encodeURIComponent(slug)}` : `id=${encodeURIComponent(id || "")}`;

    fetch(`${API_BASE_URL}/public-blogs.php?${query}`, { signal: ac.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Server responded ${res.status}`);
        }
        const txt = await res.text();
        // Try to parse JSON (some servers respond with text)
        let data;
        try {
          data = JSON.parse(txt);
        } catch {
          throw new Error("Invalid JSON from server");
        }
        if (data.success && data.data) {
          setPost(data.data as BlogPostType);
        } else {
          throw new Error("Blog not found");
        }
      })
      .catch((err: any) => {
        if (err.name === "AbortError") return;
        setError(err.message || "An error occurred while fetching the article.");
      })
      .finally(() => setLoading(false));

    return () => {
      ac.abort();
    };
  }, [slug, id]);

  /* --------------------------- Fetch comments ---------------------------- */
  useEffect(() => {
    if (!post?.id) {
      setComments([]);
      return;
    }
    const ac = new AbortController();

    fetch(`${API_BASE_URL}/comments.php?blog_id=${encodeURIComponent(post.id)}`, { signal: ac.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Comment fetch failed");
        return res.json();
      })
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setComments(data.data as CommentType[]);
        }
      })
      .catch((err: any) => {
        if (err.name === "AbortError") return;
        // Non-fatal — comments may be optional
      });

    return () => ac.abort();
  }, [post?.id]);

  /* --------------------------- Generate TOC ------------------------------- */
  // Centralized function to generate TOC from DOM inside contentRef
  const generateTOC = useCallback(() => {
    const contentEl = contentRef.current;
    if (!contentEl) {
      setToc([]);
      return;
    }

    // Query headings - only H1..H4 to avoid overly long TOC
    const headings = Array.from(contentEl.querySelectorAll("h1, h2, h3, h4")) as HTMLElement[];

    const items: Array<{ text: string; id: string; level: number; active?: boolean }> = [];

    headings.forEach((heading, idx) => {
      const text = heading.textContent?.trim() || "";
      if (!text) return;

      const id = safeId(idx, text);
      // Set id and helpful class for anchor offset (tailwind class or your CSS)
      heading.setAttribute("id", id);
      heading.classList.add("scroll-mt-24"); // ensures fixed header doesn't hide heading

      // Heading level is numeric from tagName
      const level = Number(heading.tagName.charAt(1));
      items.push({ text, id, level, active: false });
    });

    setToc(items);
  }, []);

  /* ----------------------- Debounced TOC generation ----------------------- */
  // When content changes, debounce toc generation (helps when many DOM mutations)
  useEffect(() => {
    // Clear any pending debounce
    if (tocGenerateDebounceRef.current) {
      window.clearTimeout(tocGenerateDebounceRef.current);
      tocGenerateDebounceRef.current = null;
    }
    // Debounce small amount
    tocGenerateDebounceRef.current = window.setTimeout(() => {
      generateTOC();
      tocGenerateDebounceRef.current = null;
    }, 200);

    return () => {
      if (tocGenerateDebounceRef.current) {
        window.clearTimeout(tocGenerateDebounceRef.current);
        tocGenerateDebounceRef.current = null;
      }
    };
  }, [post?.content, generateTOC]);

  /* ------------------------- MutationObserver ---------------------------- */
  // Observe the content container for future DOM changes (eg: server injected HTML)
  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;

    // If an old observer exists, disconnect it
    if (tocMutationObserverRef.current) {
      tocMutationObserverRef.current.disconnect();
      tocMutationObserverRef.current = null;
    }

    const mo = new MutationObserver(() => {
      // Debounce inside observer as DOM may mutate many times
      if (tocGenerateDebounceRef.current) {
        window.clearTimeout(tocGenerateDebounceRef.current);
      }
      tocGenerateDebounceRef.current = window.setTimeout(() => {
        generateTOC();
        tocGenerateDebounceRef.current = null;
      }, 150);
    });

    mo.observe(contentEl, { childList: true, subtree: true, characterData: true });
    tocMutationObserverRef.current = mo;

    return () => {
      mo.disconnect();
      tocMutationObserverRef.current = null;
    };
  }, [post?.content, generateTOC]);

  /* ----------------------- IntersectionObserver (Scroll-spy) --------------- */
  useEffect(() => {
    // Clean previous observer
    if (tocIntersectionObserverRef.current) {
      tocIntersectionObserverRef.current.disconnect();
      tocIntersectionObserverRef.current = null;
    }

    if (!toc.length) {
      return;
    }

    // Create new IntersectionObserver to determine which heading is active
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the entry that's closest to top and intersecting
        let activeId: string | null = null;
        // We'll pick the entry with the largest intersectionRatio that is intersecting
        let maxRatio = 0;

        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            activeId = entry.target.getAttribute("id");
          }
        });

        if (activeId) {
          setToc((prev) =>
            prev.map((item) => ({
              ...item,
              active: item.id === activeId,
            }))
          );
        }
      },
      {
        // rootMargin tuned for a fixed header; adjust if header height differs
        root: null,
        rootMargin: "-120px 0px -60% 0px",
        threshold: [0, 0.1, 0.5, 0.8],
      }
    );

    // Observe each heading element
    toc.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    tocIntersectionObserverRef.current = observer;

    return () => {
      observer.disconnect();
      tocIntersectionObserverRef.current = null;
    };
  }, [toc]);

  /* --------------------------- Scroll to heading ------------------------- */
  const scrollToHeading = (id: string) => {
    setTocOpen(false);
    const el = document.getElementById(id);
    if (!el) return;

    // Calculate offset for fixed header (same as rootMargin top)
    const offset = 120;
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });

    // Mark active immediately for better UX
    setToc((prev) => prev.map((item) => ({ ...item, active: item.id === id })));
  };

  /* --------------------------- Share Article ---------------------------- */
  const shareArticle = (platform: "facebook" | "linkedin" | "whatsapp" | "email") => {
    const url = window.location.href;
    const title = post?.title || "Article";

    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} - ${url}`)}`,
      email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
    };

    if (platform === "email") {
      window.location.href = urls.email;
    } else {
      window.open(urls[platform], "_blank", "width=600,height=400");
    }
  };

  /* --------------------------- Comment Submit ---------------------------- */
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post?.id) return;
    setSubmittingComment(true);

    try {
      const res = await fetch(`${API_BASE_URL}/comments.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blog_post_id: post.id, ...commentFormData }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Comment submitted successfully!");
        setCommentFormData({ name: "", email: "", comment: "" });
        // Optionally reload comments (lightweight)
        const commentsRes = await fetch(`${API_BASE_URL}/comments.php?blog_id=${encodeURIComponent(post.id)}`);
        const commentsData = await commentsRes.json();
        if (commentsData.success) setComments(commentsData.data || []);
      } else {
        toast.error(data.message || "Could not submit comment");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  /* ---------------------------- Back to top ------------------------------ */
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* --------------------------- Level padding map ------------------------- */
  // Tailwind cannot compile dynamic classes reliably; use this map
  const levelPadding: Record<number, string> = {
    1: "pl-3",
    2: "pl-6",
    3: "pl-9",
    4: "pl-12",
  };

  /* ----------------------------- Rendering -------------------------------- */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-violet-50 via-blue-50 to-cyan-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-violet-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading article...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-violet-50 via-blue-50 to-cyan-50 px-4">
        <div className="text-center max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Article Not Found</h2>
            <p className="text-gray-600 mb-6">{error || "The requested article could not be found."}</p>
            <Link
              to="/resources"
              className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 transition-colors font-medium"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to Resources
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- Main JSX ------------------------------- */
  return (
    <div className="min-h-screen bg-linear-to-br from-violet-50 via-blue-50 to-cyan-50">
      {/* Mobile TOC Toggle */}
      <button
        onClick={() => setTocOpen((v) => !v)}
        aria-expanded={tocOpen}
        aria-controls="toc-panel"
        className="lg:hidden fixed top-20 right-4 z-50 bg-white shadow-lg rounded-full p-3 hover:shadow-xl transition-shadow border border-gray-200"
        title="Open table of contents"
      >
        {tocOpen ? <X className="w-5 h-5 text-gray-700" /> : <Menu className="w-5 h-5 text-gray-700" />}
      </button>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT SIDEBAR - TABLE OF CONTENTS */}
          <aside
            id="toc-panel"
            className={`${tocOpen ? "block" : "hidden"} lg:block fixed lg:sticky top-20 left-0 right-0 lg:left-auto lg:right-auto z-40 lg:z-auto w-full lg:w-72 h-[calc(100vh-5rem)] lg:h-fit shrink-0 px-4 lg:px-0`}
            aria-label="Table of contents"
          >
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-xl lg:shadow-lg p-6 max-h-[calc(100vh-6rem)] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Contents</h3>
                <div className="w-8 h-1 bg-linear-to-r from-violet-500 to-blue-500 rounded-full" />
              </div>

              {toc.length > 0 ? (
                <nav className="space-y-1" aria-label="Article sections">
                  {toc.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollToHeading(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-200 text-sm ${item.active ? "bg-linear-to-r from-violet-500 to-blue-500 text-white font-semibold shadow-md" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"} ${levelPadding[item.level] ?? ""}`}
                      aria-current={item.active ? "true" : undefined}
                    >
                      <span className="line-clamp-2">{item.text}</span>
                    </button>
                  ))}
                </nav>
              ) : (
                <p className="text-sm text-gray-500 italic">No headings found</p>
              )}

              {/* Share Section */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Share2 className="w-4 h-4" />
                  Share Article
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => shareArticle("facebook")}
                    aria-label="Share on Facebook"
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => shareArticle("linkedin")}
                    aria-label="Share on LinkedIn"
                    className="p-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => shareArticle("whatsapp")}
                    aria-label="Share on WhatsApp"
                    className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => shareArticle("email")}
                    aria-label="Share via Email"
                    className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <MailPlus className="w-4 h-4" />
                  </button>
                </div>

                {/* Back to top */}
                <div className="mt-4">
                  <button
                    onClick={scrollToTop}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:shadow-sm transition"
                    aria-label="Back to top"
                  >
                    <ArrowUp className="w-4 h-4" />
                    Back to top
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <article className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
              {/* Featured Image */}

              {/* Content Container */}
              <div className="p-6 sm:p-8 md:p-10 lg:p-12">
                {/* Title */}
                <h1 className="text-3xl sm:text-3xl lg:text-3xl font-bold text-gray-900 leading-tight mb-6">
                  {post.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-violet-500 to-blue-500 overflow-hidden flex items-center justify-center shrink-0">
                      {post.author_photo ? (
                        <img
                          src={post.author_photo}
                          alt={post.author}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const parent = e.currentTarget.parentElement;
                            if (parent) {
                              parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-white font-bold text-lg">${post.author.charAt(
                                0
                              ).toUpperCase()}</div>`;
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg">
                          {post.author.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{post.author}</p>
                      {post.author_title && <p className="text-sm text-gray-600">{post.author_title}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600 ml-auto">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(post.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {post.views.toLocaleString()} views
                    </span>
                  </div>
                </div>

              {post.featured_image && (
                <div className="relative h-64 sm:h-80 md:h-96 overflow-hidden">
                  <img
                    src={post.featured_image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=600&fit=crop";
                    }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />
                </div>
              )}

                <div className="p-6 sm:p-8 md:p-10 lg:p-12">

                {/* Meta */}
              
                {/* Article content (server-provided HTML) */}
                <div
                  ref={contentRef}
                  className="prose prose-lg max-w-none
                    prose-headings:font-bold prose-headings:text-gray-900
                    prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-gray-200
                    prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-3
                    prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                    prose-a:text-violet-600 prose-a:no-underline hover:prose-a:underline
                    prose-strong:text-gray-900 prose-strong:font-semibold
                    prose-ul:my-4 prose-ol:my-4
                    prose-li:text-gray-700 prose-li:my-2
                    prose-img:rounded-xl prose-img:shadow-lg prose-img:my-8
                    prose-blockquote:border-l-4 prose-blockquote:border-violet-500 prose-blockquote:bg-gray-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:my-6
                    prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:text-violet-600"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {/* Tags */}
                {post.tags && (
                  <div className="mt-12 pt-8 border-t border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.split(",").map((tag) => (
                        <span
                          key={tag}
                          className="px-4 py-2 bg-linear-to-r from-violet-100 to-blue-100 text-violet-700 rounded-full text-sm font-medium hover:from-violet-200 hover:to-blue-200 transition-colors"
                        >
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <MessageCircle className="w-6 h-6 text-violet-600" />
                    Comments ({comments.length})
                  </h3>

                  <div className="space-y-4">
                    {comments.length === 0 && <p className="text-gray-500">Be the first to comment.</p>}

                    {comments.map((c) => (
                      <div
                        key={c.id}
                        className="bg-linear-to-br from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold shrink-0">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-semibold text-gray-900">{c.name}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(c.created_at).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </p>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{c.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Comment Form */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Leave a Comment</h3>

                  <form onSubmit={handleCommentSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={commentFormData.name}
                        onChange={(e) => setCommentFormData({ ...commentFormData, name: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none"
                        aria-label="Your name"
                      />

                      <input
                        type="email"
                        required
                        placeholder="Email Address *"
                        value={commentFormData.email}
                        onChange={(e) => setCommentFormData({ ...commentFormData, email: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none"
                        aria-label="Your email"
                      />
                    </div>

                    <textarea
                      rows={5}
                      required
                      placeholder="Write your comment... *"
                      value={commentFormData.comment}
                      onChange={(e) => setCommentFormData({ ...commentFormData, comment: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none resize-none"
                      aria-label="Your comment"
                    />

                    <button
                      type="submit"
                      disabled={submittingComment}
                      className="bg-linear-to-r from-violet-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:from-violet-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl flex items-center gap-2"
                      aria-disabled={submittingComment}
                    >
                      {submittingComment ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Post Comment"
                      )}
                    </button>
                  </form>
                </div>
              </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
