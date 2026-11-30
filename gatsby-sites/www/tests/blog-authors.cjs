const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const babel = require('@babel/core');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { parse, visit } = require('graphql');

function load(relative, mocks = {}) {
    const filename = path.join(__dirname, '../src', relative);
    const source = fs.readFileSync(filename, 'utf8');
    const { code } = babel.transformSync(source, {
        filename, babelrc: false, configFile: false,
        presets: [require.resolve('@babel/preset-react')], plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    });
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, URL,
        require: (name) => mocks[name] || require(name) }, { filename });
    return module.exports;
}
const helpers = load('utils/blogAuthors.js');
const alex = { id: 'term-1', name: 'Alex Ross', slug: 'aross' };
const second = { id: 'term-2', name: 'Second Author', slug: 'second' };
const post = { author: { node: { firstName: 'Cailyn', lastName: 'Michaan' } },
    postAuthors: { nodes: [alex, second, alex, null] },
    slug: 'example', title: 'Example', seo: { readingTime: 8 } };
assert.equal(helpers.getBlogAuthors(post).map(a => a.name).join(', '), 'Alex Ross, Second Author');
assert.equal(helpers.getBlogAuthors({ author: post.author }).length, 0);
assert.equal(helpers.getBlogAuthors(null).length, 0);
assert.equal(helpers.authorPath(alex), '/blog/author/aross/');
const Bio = load('components/Bio.js', { '../utils/blogAuthors': helpers }).default;
const card = load('components/Post.js', { '../utils/blogAuthors': helpers, gatsby: {} }).default;
const bioHtml = renderToStaticMarkup(React.createElement(Bio, { authors: helpers.getBlogAuthors(post), date: 'December 6, 2024', readingTime: 8 }));
const cardHtml = renderToStaticMarkup(React.createElement(card, { post, root: '/blog' }));
for (const html of [bioHtml, cardHtml]) {
    assert(html.includes('Alex Ross'));
    assert(html.includes('Second Author'));
    assert(!html.includes('Cailyn'));
}
assert(!bioHtml.includes('<img')); // Missing photos must not produce broken images.
assert(bioHtml.includes('/blog/author/aross/'));
const noAuthors = renderToStaticMarkup(React.createElement(Bio, { date: 'Today', readingTime: 3 }));
assert(noAuthors.includes('Today'));
assert(!noAuthors.includes('Cailyn'));
const schema = { '@graph': [{ '@type': 'BlogPosting', author: { name: 'Cailyn Michaan' }, headline: 'Example' }, { '@type': 'Organization', name: 'LivePerson' }] };
const corrected = JSON.parse(helpers.authorSchema(JSON.stringify(schema), [alex, second]));
assert.equal(corrected['@graph'][0].author.length, 2);
assert.equal(corrected['@graph'][0].author[0].url, 'https://www.liveperson.com/blog/author/aross/');
assert.equal(corrected['@graph'][1].name, 'LivePerson');
assert(!JSON.parse(helpers.authorSchema(JSON.stringify(schema), []))['@graph'][0].author);
assert.equal(helpers.authorSchema('invalid', [alex]), 'invalid');
for (const file of ['templates/Post.js', 'templates/BlogArchive.js', 'pages/blog/author/{wpPostAuthor.slug}.js']) {
    const source = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
    babel.parseSync(source, { babelrc: false, configFile: false, presets: [require.resolve('@babel/preset-react')] });
    for (const match of source.matchAll(/graphql`([\s\S]*?)`/g)) {
        const document = parse(match[1]);
        visit(document, {
            Field(field) {
                if (!['postAuthors', 'wpPostAuthor'].includes(field.name.value)) return;
                const selection = field.name.value === 'postAuthors'
                    ? field.selectionSet.selections.find(child => child.name.value === 'nodes').selectionSet
                    : field.selectionSet;
                for (const child of selection.selections) {
                    assert(['id', 'name', 'slug', 'description'].includes(child.name.value),
                        `Author query requires a nonstandard backend field: ${child.name.value}`);
                }
            },
        });
    }
}
console.log('PASS: guest/multiple/missing authors, cards, bylines, URLs, SEO attribution, JS and GraphQL syntax, frontend-only author fields');
