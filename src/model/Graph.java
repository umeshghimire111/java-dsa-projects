package model;

import java.util.*;

public class Graph {
    private final List<Node> nodes;
    private final List<Edge> edges;

    public Graph() {
        nodes = new ArrayList<>();
        edges = new ArrayList<>();
    }

    public void addNode(Node node) {
        nodes.add(node);
    }

    public void addEdge(Edge edge) {
        edges.add(edge);
        edge.getSource().addEdge(edge);
    }

    public List<Node> getNodes() { return nodes; }
    public List<Edge> getEdges() { return edges; }

    public Node getNodeById(String id) {
        return nodes.stream()
                .filter(n -> n.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    public void clearPaths() {
        edges.forEach(edge -> edge.setPath(false));
        nodes.forEach(node -> {
            node.setVisited(false);
            node.setDistance(Double.MAX_VALUE);
            node.setPreviousNode(null);
        });
    }
}