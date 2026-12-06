import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

// Fetch external book information through the Express API.
async function ExternalBookInfo({ goalTitle }) {
  let data = null;

  try {
    const res = await fetch(
      `${process.env.API_URL}/api/books/search?q=${encodeURIComponent(goalTitle)}`,
      { cache: 'no-store' }
    );

    if (res.ok) {
      data = await res.json();
    }
  } catch {
    // Keep the goal detail page available if Open Library is unavailable.
  }

  return (
    <div className="external-info">
      <h3>Open Library Suggestions:</h3>

      {!data ? (
        <p>Book suggestions are currently unavailable.</p>
      ) : (
        <>
          <p>Found {data.total || 0} matching books.</p>

          {data.results?.slice(0, 5).map((book) => (
            <p key={book.externalKey}>
              {book.title} — {book.author || 'Unknown author'}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

export default async function GoalDetailPage({ params }) {
  const { id } = await params;
  const cookieStore = await cookies();

  const res = await fetch(
    `${process.env.API_URL}/api/goals/${id}`,
    {
      cache: 'no-store',
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );

  if (res.status === 401) {
    redirect('/login');
  }

  if (res.status === 404 || res.status === 403) {
    notFound();
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch goal (status ${res.status})`);
  }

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

      <Suspense fallback={<p>Loading external book data...</p>}>
        <ExternalBookInfo goalTitle={goal.title} />
      </Suspense>
    </div>
  );
}
