import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

//separate component for the slower part

// Fetch external book information through the Express API.
async function ExternalBookInfo({ goalTitle }) {
  try {
    const res = await fetch(
      `${process.env.API_URL}/api/books/search?q=${encodeURIComponent(goalTitle)}`,
      { cache: "no-store" }
    );

    if (!res.ok) {
      return (
        <div className="external-info">
          <h3>Open Library Suggestions:</h3>
          <p>Book suggestions are currently unavailable.</p>
        </div>
      );
    }

    const data = await res.json();

    return (
      <div className="external-info">
        <h3>Open Library Suggestions:</h3>
        <p>Found {data.total || 0} matching books.</p>
        {data.results?.slice(0, 5).map((book) => (
          <p key={book.externalKey}>
            {book.title} — {book.author || "Unknown author"}
          </p>
        ))}
      </div>
    );
  } catch (error) {
    return (
      <div className="external-info">
        <h3>Open Library Suggestions:</h3>
        <p>Book suggestions are currently unavailable.</p>
      </div>
    );
  }
}


export default async function GoalDetailPage({ params }) {
  //fetch data using the dynamic route parameter from the API ex. fetch('/api/goals/abc') for /goals/abc
  const { id } = await params;

  //fetch the main goal data from the API
  const res = await fetch(`${process.env.API_URL}/api/goals/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) notFound(); //if the API returns a 404, show the not-found page
  if (!res.ok) throw new Error("Failed to fetch goal");
  const goal = await res.json();

  return (
    <div>
      <h2>{goal.title}</h2>
      <p>
        Goal: {goal.goalAmount} {goal.goalType} in {goal.year}
      </p>
      <p>
        {goal.startDate} to {goal.endDate}
      </p>
      <Link href={`/goals/${id}/edit`}>Edit Goal</Link>

      {/* wrap the slower component in Suspense to show a fallback while it loads */}
      <Suspense fallback={<p>Loading external book data...</p>}>
        <ExternalBookInfo goalTitle={goal.title} />
      </Suspense> 
    </div>
  );
}
