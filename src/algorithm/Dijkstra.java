package algorithm;

import model.Edge;
import model.Graph;
import model.Node;
import java.util.*;
import model.*;
import java.util.*;

public class Dijkstra {
    private final Graph graph;
    private final List<Node> shortestPath;

    public Dijkstra(Graph graph) {
        this.graph = graph;
        this.shortestPath = new ArrayList<>();
    }

    public boolean computeShortestPath(Node startNode, Node endNode) {
        graph.clearPaths();

        PriorityQueue<Node> queue = new PriorityQueue<>(Comparator.comparingDouble(Node::getDistance));
        startNode.setDistance(0);
        queue.add(startNode);

        while (!queue.isEmpty()) {
            Node current = queue.poll();

            if (current.isVisited()) continue;
            current.setVisited(true);

            if (current == endNode) break;

            for (Edge edge : current.getEdges()) {
                Node neighbor = edge.getDestination();
                double newDistance = current.getDistance() + edge.getWeight();

                if (newDistance < neighbor.getDistance()) {
                    neighbor.setDistance(newDistance);
                    neighbor.setPreviousNode(current);
                    queue.add(neighbor);
                }
            }
        }

        return buildShortestPath(endNode);
    }

    private boolean buildShortestPath(Node endNode) {
        shortestPath.clear();

        if (endNode.getDistance() == Double.MAX_VALUE) {
            return false;
        }

        Node current = endNode;
        while (current != null) {
            shortestPath.addFirst(current);

            if (current.getPreviousNode() != null) {
                Edge connectingEdge = findEdge(current.getPreviousNode(), current);
                if (connectingEdge != null) {
                    connectingEdge.setPath(true);
                }
            }

            current = current.getPreviousNode();
        }
        return true;
    }

    private Edge findEdge(Node source, Node destination) {
        return source.getEdges().stream()
                .filter(e -> e.getDestination() == destination)
                .findFirst()
                .orElse(null);
    }

    public List<Node> getShortestPath() {
        return new ArrayList<>(shortestPath);
    }
}