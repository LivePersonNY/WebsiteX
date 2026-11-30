import React from "react";
import { graphql } from "gatsby";
import Layout from "../../../components/Layout";
import Seo from "../../../components/Seo";
import Post from "../../../components/Post";
import { authorPath } from "../../../utils/blogAuthors";

const Author = ({ data: { wpPostAuthor: author, allWpPost } }) => {
  const canonical = new URL(
    authorPath(author),
    process.env.CAN_ROOT || "https://www.liveperson.com"
  ).href;
  const bio = author.description || "";
  return (
    <Layout>
      <Seo
        title={`${author.name} | LivePerson`}
        description={bio}
        canonical={canonical}
        robots="index, follow"
        schema={JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: author.name,
          url: canonical,
        })}
      />
      <div data-localize="false" className="pane comp-exec-card bg-transparent">
        <div className="container">
          <div className="comp-exec-card-container bg-neutral-96">
            <div className="row">
              <div className="col-lg-6 offset-lg-1">
                <h1 className="card1">{author.name}</h1>
                {bio && <p className="subtitle1">{bio}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pane bg-transparent">
        <div className="container">
          <div className="row">
            <div className="col-lg-10 offset-lg-1 mb-4">
              <h2 className="text-center">Recent blog posts</h2>
            </div>
            {allWpPost.nodes.map((post, index) => (
              <Post
                post={post}
                root="/blog"
                key={post.id}
                index={index}
                kicker="Article"
              />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};
export default Author;

export const pageQuery = graphql`
  query AuthorPosts($id: String!) {
    wpPostAuthor(id: { eq: $id }) {
      id
      name
      slug
      description
    }
    allWpPost(
      sort: { fields: date, order: DESC }
      filter: { postAuthors: { nodes: { elemMatch: { id: { eq: $id } } } } }
    ) {
      nodes {
        id
        excerpt
        isSticky
        uri
        slug
        date(formatString: "MMMM DD, YYYY")
        title
        tags {
          nodes {
            slug
          }
        }
        categories {
          nodes {
            name
            id
          }
        }
        excerpt
        featuredImage {
          node {
            altText
            mediaItemUrl
            width
            height
          }
        }
        postAuthors {
          nodes {
            id
            name
            slug
          }
        }
        seo {
          readingTime
          opengraphType
          metaRobotsNoindex
          schema {
            articleType
          }
        }
      }
    }
  }
`;
