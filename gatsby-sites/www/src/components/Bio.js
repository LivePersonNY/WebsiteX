import React from "react";
import { authorPath } from "../utils/blogAuthors";

const Bio = ({ authors = [], date, readingTime }) => (
  <div className="row">
    {authors.map((author) => (
      <div className="bio col-lg-5 mb-4" key={author.id}>
        <div className="row">
          <div className="col-lg-10">
            <div className="bio-body">
              <p className="h5">
                <a href={authorPath(author)}>{author.name}</a>
              </p>
              <p className="h6 date">
                {date} &bull; {readingTime} minutes
              </p>
            </div>
          </div>
        </div>
      </div>
    ))}
    {!authors.length && (
      <p className="h6 date">
        {date} &bull; {readingTime} minutes
      </p>
    )}
  </div>
);

export default Bio;
