package model;

import java.util.ArrayList;
import java.util.List;
import java.awt.*;

public class Node {
    private final String id;
    private final int x;
    private final int y;
    private final List<Edge> edges;
    private boolean visited;
    private double distance;
    private Node previousNode;

    public Node(String id, int x, int y) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.edges = new ArrayList<>();
        this.visited = false;
        this.distance = Double.MAX_VALUE;
        this.previousNode = null;
    }

    public String getId() { return id; }
    public int getX() { return x; }
    public int getY() { return y; }
    public List<Edge> getEdges() { return edges; }
    public boolean isVisited() { return visited; }
    public void setVisited(boolean visited) { this.visited = visited; }
    public double getDistance() { return distance; }
    public void setDistance(double distance) { this.distance = distance; }
    public Node getPreviousNode() { return previousNode; }
    public void setPreviousNode(Node previousNode) { this.previousNode = previousNode; }

    public void addEdge(Edge edge) {
        edges.add(edge);
    }

    public void draw(Graphics g, boolean isHighlighted) {
        g.setColor(isHighlighted ? Color.RED : Color.BLUE);
        g.fillOval(x - 15, y - 15, 30, 30);
        g.setColor(Color.WHITE);
        g.drawString(id, x - 5, y + 5);
        g.setColor(Color.BLACK);
        g.drawOval(x - 15, y - 15, 30, 30);

        if (distance != Double.MAX_VALUE && distance > 0) {
            g.setColor(Color.MAGENTA);
            g.drawString(String.format("%.1f", distance), x - 20, y - 20);
        }
    }

    public boolean contains(int mouseX, int mouseY) {
        return Math.hypot(mouseX - x, mouseY - y) <= 15;
    }
}