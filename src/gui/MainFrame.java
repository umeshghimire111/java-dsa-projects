package gui;

import javax.swing.*;
import java.awt.*;
import javax.swing.*;
import java.awt.*;

public class MainFrame extends JFrame {
    private final GraphPanel graphPanel;

    public MainFrame() {
        setTitle("Dijkstra Algorithm Visualizer");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLayout(new BorderLayout());

        graphPanel = new GraphPanel();
        add(graphPanel, BorderLayout.CENTER);
        add(createToolbar(), BorderLayout.NORTH);

        pack();
        setLocationRelativeTo(null);
    }

    private JToolBar createToolbar() {
        JToolBar toolbar = new JToolBar();

        JButton addButton = new JButton("Add Nodes");
        JButton connectButton = new JButton("Connect Nodes");
        JButton startButton = new JButton("Set Start");
        JButton endButton = new JButton("Set End");
        JButton runButton = new JButton("Run Dijkstra");
        JButton clearButton = new JButton("Clear All");

        addButton.addActionListener(e -> graphPanel.setMode("add"));
        connectButton.addActionListener(e -> graphPanel.setMode("connect"));
        startButton.addActionListener(e -> graphPanel.setMode("start"));
        endButton.addActionListener(e -> graphPanel.setMode("end"));
        runButton.addActionListener(e -> graphPanel.runDijkstra());
        clearButton.addActionListener(e -> graphPanel.setMode("clear"));

        toolbar.add(addButton);
        toolbar.add(connectButton);
        toolbar.add(startButton);
        toolbar.add(endButton);
        toolbar.add(runButton);
        toolbar.add(clearButton);

        return toolbar;
    }
}