declare namespace App {
  interface Locals {
    /** The post being rendered. Set by layouts/Post.astro, read by Cite and CiteThis. */
    post?: {
      id: string;
      title: string;
      date: Date;
      url: string;
      references: { id: string; text: string; url?: string }[];
    };
  }
}
