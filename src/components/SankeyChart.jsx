import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { sankey, sankeyLinkHorizontal } from "d3-sankey";

export default function SankeyChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !data.nodes || !Array.isArray(data.nodes) || !data.links || !Array.isArray(data.links)) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 800;
    const height = 500;
    const margin = { top: 20, right: 160, bottom: 20, left: 160 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const sankeyGenerator = sankey()
      .nodeWidth(15)
      .nodePadding(50)
      .extent([
        [0, 0],
        [width - margin.left - margin.right, height - margin.top - margin.bottom],
      ]);

    const graph = sankeyGenerator({
      nodes: data.nodes.map((d) => ({ ...d })),
      links: data.links.map((d) => ({ ...d })),
    });

    const color = d3.scaleOrdinal(d3.schemeCategory10);

    g.append("g")
      .selectAll("rect")
      .data(graph.nodes)
      .join(
        enter => enter.append("rect")
          .attr("x", (d) => d.x0)
          .attr("y", (d) => d.y0)
          .attr("height", (d) => d.y1 - d.y0)
          .attr("width", (d) => d.x1 - d.x0)
          .attr("fill", (d) => color(d.id))
          .attr("opacity", 0)
          .style("cursor", "pointer")
          .call(enter => enter.transition().duration(500).attr("opacity", 1)),
        update => update
          .call(update => update.transition().duration(500)
            .attr("x", (d) => d.x0)
            .attr("y", (d) => d.y0)
            .attr("height", (d) => d.y1 - d.y0)
            .attr("width", (d) => d.x1 - d.x0)
          ),
        exit => exit.call(exit => exit.transition().duration(500).attr("opacity", 0).remove())
      )
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("opacity", 0.8);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.id}</strong><br>Value: ${d.value}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("opacity", 1);
        tooltip.style("visibility", "hidden");
      });

    g.append("g")
      .attr("fill", "none")
      .attr("stroke-opacity", 0.5)
      .selectAll("path")
      .data(graph.links)
      .join(
        enter => enter.append("path")
          .attr("d", sankeyLinkHorizontal())
          .attr("stroke", (d) => color(d.source.id))
          .attr("stroke-width", (d) => Math.max(1, d.width))
          .attr("stroke-opacity", 0)
          .style("cursor", "pointer")
          .call(enter => enter.transition().duration(500).attr("stroke-opacity", 0.5)),
        update => update
          .call(update => update.transition().duration(500)
            .attr("d", sankeyLinkHorizontal())
            .attr("stroke-width", (d) => Math.max(1, d.width))
          ),
        exit => exit.call(exit => exit.transition().duration(500).attr("stroke-opacity", 0).remove())
      )
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("stroke-opacity", 1);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.source.id} → ${d.target.id}</strong><br>Value: ${d.value}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("stroke-opacity", 0.5);
        tooltip.style("visibility", "hidden");
      });

    g.append("g")
      .attr("font-size", 10)
      .attr("font-family", "sans-serif")
      .selectAll("text")
      .data(graph.nodes)
      .join("text")
      .attr("x", (d) => (d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6))
      .attr("y", (d) => (d.y1 + d.y0) / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => (d.x0 < width / 2 ? "start" : "end"))
      .text((d) => d.id);
  }, [data]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "400px",
      }}
    />
  );
}
