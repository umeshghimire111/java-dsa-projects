package gui;

import model.Edge;
import model.Graph;
import model.Node;
import javax.swing.*;
import java.awt.*;
import java.util.List;
import model.*;
import algorithm.Dijkstra;
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;
import java.util.ArrayList;

public class GraphPanel extends JPanel {
    private final Graph graph;
    private final Dijkstra dijkstra;
    private final List<Node> selectedNodes;
    private Node startNode;
    private Node endNode;
    private String mode;

    public GraphPanel() {
        graph = new Graph();
        dijkstra = new Dijkstra(graph);
        selectedNodes = new ArrayList<>();
        mode = "add";

        setBackground(Color.WHITE);
        setPreferredSize(new Dimension(800, 600));

        addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                handleMouseClick(e.getX(), e.getY());
            }
        });
    }

    private void handleMouseClick(int x, int y) {
        Node clickedNode = findNodeAt(x, y);

        switch (mode) {
            case "add":
                if (clickedNode == null) {
                    String id = "N" + (graph.getNodes().size() + 1);
                    graph.addNode(new Node(id, x, y));
                }
                break;

            case "connect":
                if (clickedNode != null) {
                    selectedNodes.add(clickedNode);
                    if (selectedNodes.size() == 2) {
                        createEdge(selectedNodes.get(0), selectedNodes.get(1));
                        selectedNodes.clear();
                    }
                }
                break;

            case "start":
                if (clickedNode != null && clickedNode != endNode) {
                    startNode = clickedNode;
                    JOptionPane.showMessageDialog(this, "Start node set to: " + startNode.getId());
                }
                break;

            case "end":
                if (clickedNode != null && clickedNode != startNode) {
                    endNode = clickedNode;
                    JOptionPane.showMessageDialog(this, "End node set to: " + endNode.getId());
                }
                break;

            case "clear":
                graph.clearPaths();
                repaint();
                break;
        }

        repaint();
    }

    private void createEdge(Node source, Node destination) {
        String weightStr = JOptionPane.showInputDialog(this, "Enter edge weight:", "1");
        if (weightStr != null) {
            try {
                double weight = Double.parseDouble(weightStr);
                graph.addEdge(new Edge(source, destination, weight));
                graph.addEdge(new Edge(destination, source, weight));
            } catch (NumberFormatException ex) {
                JOptionPane.showMessageDialog(this, "Invalid weight!");
            }
        }
    }

    private Node findNodeAt(int x, int y) {
        for (Node node : graph.getNodes()) {
            if (node.contains(x, y)) {
                return node;
            }
        }
        return null;
    }

    public void runDijkstra() {
        if (startNode != null && endNode != null) {
            if (dijkstra.computeShortestPath(startNode, endNode)) {
                repaint();
                JOptionPane.showMessageDialog(this,
                        "Shortest path found!\nDistance: " + endNode.getDistance());
            } else {
                JOptionPane.showMessageDialog(this, "No path found between nodes!");
            }
        } else {
            JOptionPane.showMessageDialog(this, "Please set both start and end nodes!");
        }
    }

    public void setMode(String mode) {
        this.mode = mode;
        selectedNodes.clear();

        if (mode.equals("clear")) {
            graph.clearPaths();
            startNode = null;
            endNode = null;
            repaint();
        }
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);

        for (Edge edge : graph.getEdges()) {
            edge.draw(g);
        }

        for (Node node : graph.getNodes()) {
            boolean isHighlighted = (node == startNode || node == endNode);
            node.draw(g, isHighlighted);
        }
        g.setColor(Color.GREEN);
        for (Node node : selectedNodes) {
            g.fillOval(node.getX() - 20, node.getY() - 20, 40, 40);
            node.draw(g, false);
        }
        g.setColor(Color.GRAY);
        g.drawString("Mode: " + mode, 10, 20);
        if (startNode != null) g.drawString("Start: " + startNode.getId(), 10, 40);
        if (endNode != null) g.drawString("End: " + endNode.getId(), 10, 60);
    }
}