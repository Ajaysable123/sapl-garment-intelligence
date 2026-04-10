# POC Challenge: Garment Intelligence Tagger

Hey Ajay,

Thanks again for the great conversation yesterday. As discussed, I'd love to see how you think and build. Here's a small project that maps directly to something we're building at SAPL.

## The Problem

We make thousands of garments every year across multiple design teams in 6 cities. Today, every garment lives in someone's head or a folder on their laptop. There's no searchable, tagged library — so when a designer in Spain develops something similar to what our Bangalore team already made, nobody knows. We waste time, we miss connections, and our 40 years of design history isn't compounding into intelligence.

We want to build a garment library where every piece is tagged with structured attributes — and the first step is making AI do the heavy lifting of tagging from photos.

## What I'd Like You to Build

### Part 1: Design the Taxonomy

Before writing any code, think about this: if you were building a searchable library of garments for a fashion manufacturer, what attributes (tags) would you track for each garment?

Think about it from two angles:
- What can AI reliably detect from a photo alone?
- What would a designer or merchandiser actually search by?

Write up your proposed taxonomy — the tag categories, possible values, and a brief note on why each matters. Don't overthink the format; a clean markdown doc is perfect. I want to see how you think about structuring this, not just what tags you pick.

### Part 2: Build the Tagger

Build a tool that takes a garment image as input and returns structured tags based on your taxonomy. Use any LLM with vision capability (Claude, GPT-4o, Gemini — your choice).

Requirements:
- Takes an image (file upload or URL) and returns structured JSON output
- Each tag should include a confidence indicator (high / medium / low) so we know what to trust vs. what needs human review
- Should handle variety — shirts, dresses, jackets, trousers, casual, formal, printed, plain
- Brief README explaining how to run it

### Part 3: Make It Searchable

Once garments are tagged, make them findable. Add a simple way to search or filter across the tagged garments. This could be:
- A basic UI where I can filter by tag combinations ("show me all oversized printed shirts")
- A natural language search ("casual summer menswear in blue")
- Or anything else you think works

I'm not judging frontend polish — I'm looking at whether the search logic is smart and whether the results make sense.

## What I'll Send You

15-20 garment photos — a mix of flat lays and model shots, menswear and womenswear, across different categories (shirts, trousers, dresses, jackets, etc.). I'll share these via Google Drive within the next few hours.

## Timeline

72 hours from when you receive the photos. No tricks here — I want to see how you think and build, not how fast you type. Take the time to make smart decisions.

## What I'm Evaluating

Being transparent:
1. **Taxonomy thinking** — Did you design something a real design team would actually use? Or is it a generic list?
2. **Technical execution** — Does the tagger actually work well on diverse garments? How does it handle ambiguity?
3. **Product sense** — Did you make choices that make the tool useful, not just functional? Did you go beyond the brief anywhere?
4. **Code quality** — Is it clean, documented, and something another engineer could pick up?

## Deliverable

Share a GitHub repo (or zip) containing:
- Your taxonomy document
- The tagger tool (with README)
- The search interface
- A brief note on what you'd improve with more time

Good luck — and feel free to ping me if you have questions about the business context. I'd rather you ask than assume.

Pratik
