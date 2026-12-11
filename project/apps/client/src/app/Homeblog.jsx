import React from "react";
import Moment from "react-moment";

const HOME_BLOG_POSTS = [
  {
    link: "https://growth91.com/blog/is-equity-crowdfunding-legal-in-india/",
    title:
      "Is Equity Crowdfunding Legal in India? SEBI Rules, Section 42 & the Legal Alternatives",
    date: "2026-12-02T13:27:28",
    img: "https://growth91.com/blog/wp-content/uploads/2026/12/Equity-Crowdfunding-Legal-Guide-India.png",
    category: "Investment Guide",
    author: "Admin",
  },
  {
    link: "https://growth91.com/blog/sebi-angel-fund-rules/",
    title:
      "SEBI's New Angel Fund Rules Explained: What the March 2027 Deadline Means for Investors",
    date: "2026-11-25T08:26:39",
    img: "https://growth91.com/blog/wp-content/uploads/2026/11/SEBI-Angel-Fund-Rules_-March-2027-Deadline.png",
    category: "Investment Guide",
    author: "Admin",
  },
  {
    link: "https://growth91.com/blog/accredited-investor-india/",
    title:
      "Accredited Investor in India: Eligibility, Certification & What It Unlocks for Startup Investing",
    date: "2026-11-21T08:26:06",
    img: "https://growth91.com/blog/wp-content/uploads/2026/11/Accredited-Investor-Growth-Guide.png",
    category: "Investment Guide",
    author: "Admin",
  },
];

export const Homeblog = () => {
  return (
    <section class="business-crowd">
      <div class="container">
        <div class="row">
          <div class="heading-title founder-text">
            <p>
              <span></span>{" "}
            </p>
            <h2> Latest News and Trends in Indian Startup Investments</h2>
            <p>
              {" "}
              Stay informed about the latest news, trends, and insights on
              investing in Indian startups through our expert-curated blog.
            </p>
          </div>
        </div>

        <div class="row blog-rows">
          {HOME_BLOG_POSTS.map((post) => (
            <div class="col-lg-4 col-md-6 col-sm-6 blog-columns" key={post.link}>
              <div
                class="single-following-post aos-init aos-animate"
                data-aos="fade-up"
              >
                <a href={post.link} class="following-post-thum">
                  <img
                    src={post.img}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <div class="following-post-content">
                  <div class="following-blog-post-top">
                    <div class="trending-blog-post-category">
                      <a href={post.link} class="business">
                        {post.category}
                      </a>
                    </div>
                    <div class="following-blog-post-author">
                      By <a href={post.link}>{post.author}</a>
                    </div>
                  </div>
                  <h5 class="following-blog-post-title">
                    <a href={post.link}>{post.title}</a>
                  </h5>
                  <div class="following-blog-post-meta">
                    <div class="post-meta-left-side">
                      <span class="post-date">
                        <i class="fa-regular fa-calendar"></i>
                        <a href={post.link}>
                          <Moment date={post.date} format="MMM Do YY" />
                        </a>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
