package model;


import java.awt.*;

public class Edge {
    private final Node source;
    private final Node destination;
    private final double weight;
    private boolean isPath;

    public Edge(Node source, Node destination, double weight) {
        this.source = source;
        this.destination = destination;
        this.weight = weight;
        this.isPath = false;
    }

    public Node getSource() { return source; }
    public Node getDestination() { return destination; }
    public double getWeight() { return weight; }
    public boolean isPath() { return isPath; }
    public void setPath(boolean path) { isPath = path; }

    public void draw(Graphics g) {
        Graphics2D g2d = (Graphics2D) g;
        g2d.setStroke(new BasicStroke(isPath ? 3 : 1));
        g2d.setColor(isPath ? Color.RED : Color.BLACK);

        g2d.drawLine(source.getX(), source.getY(), destination.getX(), destination.getY());

        int midX = (source.getX() + destination.getX()) / 2;
        int midY = (source.getY() + destination.getY()) / 2;
        g2d.setColor(Color.BLUE);
        g2d.drawString(String.valueOf((int)weight), midX, midY);
    }
}