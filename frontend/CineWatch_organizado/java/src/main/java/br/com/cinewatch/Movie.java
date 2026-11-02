package br.com.cinewatch;

public class Movie {
    private String id;
    private String title;
    private int year;
    private int minutes;
    private double rating;
    private String director;
    private String cast;
    private String synopsis;
    private boolean seen;

    public Movie() {}

    public Movie(String id, String title, int year, int minutes, double rating,
                 String director, String cast, String synopsis, boolean seen) {
        this.id = id;
        this.title = title;
        this.year = year;
        this.minutes = minutes;
        this.rating = rating;
        this.director = director;
        this.cast = cast;
        this.synopsis = synopsis;
        this.seen = seen;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }
    public int getMinutes() { return minutes; }
    public void setMinutes(int minutes) { this.minutes = minutes; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public String getDirector() { return director; }
    public void setDirector(String director) { this.director = director; }
    public String getCast() { return cast; }
    public void setCast(String cast) { this.cast = cast; }
    public String getSynopsis() { return synopsis; }
    public void setSynopsis(String synopsis) { this.synopsis = synopsis; }
    public boolean isSeen() { return seen; }
    public void setSeen(boolean seen) { this.seen = seen; }
}
