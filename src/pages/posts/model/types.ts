export interface Post {
  id: string;
  subreddit: string;
  topic: string;
  date: string;
  title: string;
  body: string;
  url: string;
  score: number;
  comments: number;
}

export interface Sub {
  name: string;
  topic: string;
}
